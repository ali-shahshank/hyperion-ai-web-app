'use client';

import { use, useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import MessageBubble from '@/components/MessageBubble';
import PromptInput from '@/components/PromptInput';
import {
  createMessage,
  deleteMessagesFrom,
  getChat,
  getMessages,
} from '@/lib/actions';
import { DEFAULT_CHAT_MODEL } from '@/lib/models';
import { createClient } from '@/lib/supabase/client';
import { uploadChatFile } from '@/lib/uploadChatFile';

interface ChatPageProps {
  params: Promise<{ id: string }>;
}

interface MessageMetadata {
  createdAt?: string;
}

interface DbMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string | null;
  attachments?:
    | { filename: string; mediaType: string; storageUrl?: string }[]
    | null;
}

interface InitAttachment {
  filename: string;
  mediaType: string;
  storageUrl: string;
}

interface ChatInitPayload {
  text: string;
  attachments: InitAttachment[];
}

type FilePart = {
  type: 'file';
  filename: string;
  mediaType: string;
  url: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseChatInitPayload(raw: string): ChatInitPayload | null {
  try {
    const value: unknown = JSON.parse(raw);

    if (!isRecord(value)) return null;

    if (typeof value.text !== 'string' || !Array.isArray(value.attachments)) {
      return null;
    }

    const attachments: InitAttachment[] = [];

    for (const item of value.attachments) {
      if (!isRecord(item)) return null;

      if (
        typeof item.filename !== 'string' ||
        typeof item.mediaType !== 'string' ||
        typeof item.storageUrl !== 'string'
      ) {
        return null;
      }

      attachments.push({
        filename: item.filename,
        mediaType: item.mediaType,
        storageUrl: item.storageUrl,
      });
    }

    return {
      text: value.text,
      attachments,
    };
  } catch {
    return null;
  }
}

function extractFileParts(
  parts: Array<Record<string, unknown> & { type: string }>,
): FilePart[] {
  return parts.filter((p): p is FilePart => p.type === 'file');
}

async function filesToParts(files: File[]): Promise<FilePart[]> {
  return Promise.all(
    files.map(
      (file) =>
        new Promise<FilePart>((resolve, reject) => {
          const reader = new FileReader();

          reader.onload = () => {
            if (typeof reader.result !== 'string') {
              reject(new Error('Failed to read file.'));
              return;
            }

            resolve({
              type: 'file',
              filename: file.name,
              mediaType: file.type,
              url: reader.result,
            });
          };

          reader.onerror = () => {
            reject(new Error('Failed to read file.'));
          };

          reader.readAsDataURL(file);
        }),
    ),
  );
}

function getTextContent(parts: { type: string; text?: string }[]): string {
  return parts
    .filter((p): p is { type: 'text'; text: string } => p.type === 'text')
    .map((p) => p.text)
    .join('');
}

export default function ChatConversationPage({ params }: ChatPageProps) {
  const { id } = use(params);
  const router = useRouter();

  const bottomRef = useRef<HTMLDivElement>(null);
  const sentInitial = useRef(false);

  const [error, setError] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [mounted, setMounted] = useState(false);

  const {
    messages,
    sendMessage,
    stop,
    setMessages,
    status: chatStatus,
  } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
      body: { model: DEFAULT_CHAT_MODEL, chatId: id },
    }),
    id,
    onError: () => setError('Something went wrong. Please try again.'),
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const isLoading = chatStatus === 'submitted' || chatStatus === 'streaming';

  const handleSubmit = useCallback(
    async (content: string, files: File[] = [], prebuiltParts?: FilePart[]) => {
      setError(null);

      try {
        const fileParts =
          prebuiltParts ?? (files.length > 0 ? await filesToParts(files) : []);

        // Upload only newly selected files.
        // Prebuilt parts already contain their storage URLs.
        let storageUrls: string[] = [];

        if (files.length > 0 && !prebuiltParts) {
          const supabase = createClient();

          const {
            data: { user },
          } = await supabase.auth.getUser();

          if (user) {
            storageUrls = await Promise.all(
              files.map((file) => uploadChatFile(file, user.id, id)),
            );
          }
        }

        const attachmentMeta = fileParts.map((part, index) => ({
          filename: part.filename,
          mediaType: part.mediaType,
          storageUrl:
            storageUrls[index] ??
            (part.url.startsWith('https://') ? part.url : undefined),
        }));

        await createMessage({
          chatId: id,
          role: 'user',
          content,
          attachments: attachmentMeta.length > 0 ? attachmentMeta : undefined,
        });

        sendMessage({
          role: 'user',
          parts: [...fileParts, { type: 'text', text: content }],
          metadata: {
            createdAt: new Date().toISOString(),
          },
        });
      } catch {
        setError('Failed to send message. Please try again.');
      }
    },
    [id, sendMessage],
  );

  // Edit an existing user message.
  const handleEdit = useCallback(
    async (messageId: string, newContent: string) => {
      const idx = messages.findIndex((message) => message.id === messageId);

      if (idx === -1) return;

      const message = messages[idx];
      const meta = message.metadata as MessageMetadata | undefined;

      if (meta?.createdAt) {
        const result = await deleteMessagesFrom(id, meta.createdAt);

        if (result?.error) {
          setError('Failed to edit message. Please try again.');
          return;
        }
      }

      const fileParts = extractFileParts(
        message.parts as Array<Record<string, unknown> & { type: string }>,
      );

      setMessages(messages.slice(0, idx));

      await handleSubmit(
        newContent,
        [],
        fileParts.length > 0 ? fileParts : undefined,
      );
    },
    [messages, setMessages, handleSubmit, id],
  );

  // Regenerate the latest user message.
  const handleRegenerate = useCallback(async () => {
    const lastUserIdx = messages.reduceRight(
      (found, message, index) =>
        found !== -1 ? found : message.role === 'user' ? index : -1,
      -1,
    );

    if (lastUserIdx === -1) return;

    const message = messages[lastUserIdx];
    const meta = message.metadata as MessageMetadata | undefined;

    if (meta?.createdAt) {
      const result = await deleteMessagesFrom(id, meta.createdAt);

      if (result?.error) {
        setError('Failed to regenerate. Please try again.');
        return;
      }
    }

    const lastUserContent = getTextContent(
      message.parts as Array<{ type: string; text?: string }>,
    );

    const fileParts = extractFileParts(
      message.parts as Array<Record<string, unknown> & { type: string }>,
    );

    setMessages(messages.slice(0, lastUserIdx));

    await handleSubmit(
      lastUserContent,
      [],
      fileParts.length > 0 ? fileParts : undefined,
    );
  }, [messages, setMessages, handleSubmit, id]);

  // Authenticate and load existing messages.
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const chatResult = await getChat(id);

        if (cancelled) return;

        if (chatResult?.error || !chatResult?.data) {
          router.replace('/chat');
          return;
        }

        const msgResult = await getMessages(id);

        if (cancelled) return;

        const existing = (msgResult?.data ?? []) as DbMessage[];

        if (existing.length > 0) {
          setMessages(
            existing.map((message) => ({
              id: message.id,
              role: message.role,
              parts: [
                ...(message.attachments ?? []).map((attachment) => ({
                  type: 'file' as const,
                  filename: attachment.filename,
                  mediaType: attachment.mediaType,
                  url: attachment.storageUrl ?? '',
                })),
                {
                  type: 'text' as const,
                  text: message.content,
                },
              ],
              metadata: {
                createdAt: message.created_at ?? undefined,
              },
            })),
          );
        }

        setAuthChecked(true);
      } catch {
        if (!cancelled) {
          router.replace('/chat');
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [id, router, setMessages]);

  // Process the initial message after authentication and chat loading.
  useEffect(() => {
    if (!authChecked || sentInitial.current) return;

    const storageKey = `chat_init_${id}`;

    try {
      const stored = sessionStorage.getItem(storageKey);

      if (!stored) return;

      const payload = parseChatInitPayload(stored);

      // Prevent duplicate processing, including malformed payloads.
      sentInitial.current = true;
      sessionStorage.removeItem(storageKey);

      if (!payload) {
        setError('Unable to process the initial message.');
        return;
      }

      const prebuiltParts: FilePart[] = payload.attachments.map(
        (attachment) => ({
          type: 'file',
          filename: attachment.filename,
          mediaType: attachment.mediaType,
          url: attachment.storageUrl,
        }),
      );

      void handleSubmit(
        payload.text,
        [],
        prebuiltParts.length > 0 ? prebuiltParts : undefined,
      );
    } catch {
      setError('Failed to process the initial message.');
    }
  }, [authChecked, id, handleSubmit]);

  // Automatically scroll to the latest message.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!mounted || !authChecked) {
    return (
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress size={24} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          py: 3,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {messages.length === 0 && !isLoading && (
          <Box sx={{ textAlign: 'center', mt: 8 }}>
            <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>
              Start the conversation...
            </Typography>
          </Box>
        )}

        {(() => {
          const lastAssistantIdx = messages.reduceRight(
            (found, message, index) =>
              found !== -1 ? found : message.role === 'assistant' ? index : -1,
            -1,
          );

          return messages.map((message, index) => {
            const textContent = getTextContent(
              message.parts as Array<{ type: string; text?: string }>,
            );

            const nextRole = messages[index + 1]?.role;

            const showDivider =
              nextRole === 'user' && message.role === 'assistant';

            const meta = message.metadata as MessageMetadata | undefined;

            return (
              <MessageBubble
                key={message.id}
                message={{
                  id: message.id,
                  role: message.role as 'user' | 'assistant',
                  content: textContent,
                  parts: message.parts as Array<
                    Record<string, unknown> & { type: string }
                  >,
                  createdAt: meta?.createdAt
                    ? new Date(meta.createdAt)
                    : undefined,
                }}
                showDivider={showDivider}
                isLast={index === lastAssistantIdx}
                isLoading={isLoading}
                onEdit={handleEdit}
                onRegenerate={handleRegenerate}
              />
            );
          });
        })()}

        {isLoading && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              px: { xs: 2, md: 4 },
              py: 1,
            }}
          >
            <CircularProgress
              size={14}
              thickness={5}
              sx={{ color: 'text.secondary' }}
            />

            <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
              Thinking...
            </Typography>
          </Box>
        )}

        <div ref={bottomRef} />
      </Box>

      {error && (
        <Box sx={{ px: { xs: 2, md: 4 }, pb: 1 }}>
          <Alert
            severity="error"
            onClose={() => setError(null)}
          >
            {error}
          </Alert>
        </Box>
      )}

      <Box
        sx={{
          px: { xs: 2, md: 4 },
          py: 2,
          borderTop: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
        }}
      >
        <PromptInput
          onSubmit={handleSubmit}
          onStop={stop}
          isLoading={isLoading}
          placeholder="Message Hyperion..."
        />
      </Box>
    </Box>
  );
}
