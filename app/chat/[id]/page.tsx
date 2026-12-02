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
  deleteMessage,
  getChat,
  getMessages,
  deleteMessagesFrom,
} from '@/lib/actions';

import { DEFAULT_CHAT_MODEL } from '@/lib/models';
import { createClient } from '@/lib/supabase/client';
import { uploadChatFile } from '@/lib/uploadChatFile';

interface ChatPageProps {
  params: Promise<{ id: string }>;
}

interface MessageMetadata {
  createdAt?: string; // ISO string — Date isn't serialisable across SDK state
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

interface InitAttachment {
  filename: string;
  mediaType: string;
  storageUrl: string;
}

interface ChatInitPayload {
  text: string;
  attachments: InitAttachment[];
}

function parseChatInitPayload(raw: string): ChatInitPayload | null {
  try {
    const value: unknown = JSON.parse(raw);

    if (typeof value !== 'object' || value === null) {
      return null;
    }

    const obj = value as Record<string, unknown>;

    if (typeof obj.text !== 'string' || !Array.isArray(obj.attachments)) {
      return null;
    }

    const attachments: InitAttachment[] = [];

    for (const item of obj.attachments) {
      if (typeof item !== 'object' || item === null) {
        return null;
      }

      const attachment = item as Record<string, unknown>;

      if (
        typeof attachment.filename !== 'string' ||
        !attachment.filename.trim() ||
        typeof attachment.mediaType !== 'string' ||
        !attachment.mediaType.trim() ||
        typeof attachment.storageUrl !== 'string'
      ) {
        return null;
      }

      let url: URL;

      try {
        url = new URL(attachment.storageUrl);
      } catch {
        return null;
      }

      if (url.protocol !== 'https:') {
        return null;
      }

      attachments.push({
        filename: attachment.filename,
        mediaType: attachment.mediaType,
        storageUrl: attachment.storageUrl,
      });
    }

    return {
      text: obj.text,
      attachments,
    };
  } catch {
    return null;
  }
}

async function filesToParts(files: File[]) {
  return Promise.all(
    files.map(
      (file) =>
        new Promise<{
          type: 'file';
          filename: string;
          mediaType: string;
          url: string;
        }>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () =>
            resolve({
              type: 'file',
              filename: file.name,
              mediaType: file.type,
              url: reader.result as string,
            });
          reader.onerror = reject;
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

  // handle Submit
  const handleSubmit = useCallback(
    async (
      content: string,
      files: File[] = [],
      prebuiltParts?: {
        type: 'file';
        filename: string;
        mediaType: string;
        url: string;
      }[],
      prebuiltAttachments?: {
        filename: string;
        mediaType: string;
        storageUrl?: string;
      }[],
    ) => {
      setError(null);
      try {
        let fileParts = prebuiltParts ?? [];
        let attachmentMeta = prebuiltAttachments ?? [];

        if (files.length > 0) {
          fileParts = await filesToParts(files);
          const supabase = createClient();
          const {
            data: { user },
          } = await supabase.auth.getUser();
          if (user) {
            const storageUrls = await Promise.all(
              files.map((f) => uploadChatFile(f, user.id, id)),
            );
            attachmentMeta = fileParts.map((p, i) => ({
              filename: p.filename,
              mediaType: p.mediaType,
              storageUrl: storageUrls[i],
            }));
          }
        }

        await createMessage({
          chatId: id,
          role: 'user',
          content,
          attachments: attachmentMeta.length > 0 ? attachmentMeta : undefined,
        });

        sendMessage({
          role: 'user',
          parts: [...fileParts, { type: 'text', text: content }],
          metadata: { createdAt: new Date().toISOString() },
        });
      } catch {
        setError('Failed to send message. Please try again.');
      }
    },
    [id, sendMessage],
  );

  // Extract file parts and attachments from a message
  function extractFileParts(msg: (typeof messages)[number]) {
    return (
      msg.parts as Array<Record<string, unknown> & { type: string }>
    ).filter(
      (
        p,
      ): p is {
        type: 'file';
        filename: string;
        mediaType: string;
        url: string;
      } => p.type === 'file',
    );
  }

  // handle Edit
  const handleEdit = useCallback(
    async (messageId: string, newContent: string) => {
      const idx = messages.findIndex((m) => m.id === messageId);
      if (idx === -1) return;
      const msg = messages[idx];
      const createdAt = (msg.metadata as MessageMetadata | undefined)
        ?.createdAt;
      if (createdAt) await deleteMessagesFrom(id, createdAt);
      setMessages(messages.slice(0, idx));

      const existingFileParts = extractFileParts(msg);
      const existingAttachments = existingFileParts.map((p) => ({
        filename: p.filename,
        mediaType: p.mediaType,
        storageUrl: p.url.startsWith('data:') ? undefined : p.url,
      }));

      await handleSubmit(
        newContent,
        [],
        existingFileParts.length > 0 ? existingFileParts : undefined,
        existingAttachments.length > 0 ? existingAttachments : undefined,
      );
    },
    [messages, setMessages, handleSubmit, id],
  );

  // handle Regenerate
  const handleRegenerate = useCallback(async () => {
    const lastUserIdx = messages.reduceRight(
      (found, msg, i) => (found !== -1 ? found : msg.role === 'user' ? i : -1),
      -1,
    );
    if (lastUserIdx === -1) return;

    const userMsg = messages[lastUserIdx];
    const createdAt = (userMsg.metadata as MessageMetadata | undefined)
      ?.createdAt;
    if (createdAt) await deleteMessagesFrom(id, createdAt);
    setMessages(messages.slice(0, lastUserIdx));

    const lastUserContent = getTextContent(
      userMsg.parts as Array<{ type: string; text?: string }>,
    );
    const existingFileParts = extractFileParts(userMsg);
    const existingAttachments = existingFileParts.map((p) => ({
      filename: p.filename,
      mediaType: p.mediaType,
      storageUrl: p.url.startsWith('data:') ? undefined : p.url,
    }));

    await handleSubmit(
      lastUserContent,
      [],
      existingFileParts.length > 0 ? existingFileParts : undefined,
      existingAttachments.length > 0 ? existingAttachments : undefined,
    );
  }, [messages, setMessages, handleSubmit, id]);

  // Auth + load existing messages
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
            existing.map((msg) => ({
              id: msg.id,
              role: msg.role,
              parts: [
                ...(msg.attachments ?? []).map((a) => ({
                  type: 'file' as const,
                  filename: a.filename,
                  mediaType: a.mediaType,
                  url: a.storageUrl ?? '',
                })),
                { type: 'text' as const, text: msg.content },
              ],
              metadata: { createdAt: msg.created_at ?? undefined },
            })),
          );
        }
        setAuthChecked(true);
      } catch {
        if (!cancelled) router.replace('/chat');
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [id, router, setMessages]);

  // Send initial message from sessionStorage
  useEffect(() => {
    if (!authChecked || sentInitial.current) return;

    const storageKey = `chat_init_${id}`;

    try {
      const raw = sessionStorage.getItem(storageKey);

      if (!raw) return;

      sentInitial.current = true;
      sessionStorage.removeItem(storageKey);

      const payload = parseChatInitPayload(raw);

      if (!payload) return;

      const prebuiltParts = payload.attachments.map((attachment) => ({
        type: 'file' as const,
        filename: attachment.filename,
        mediaType: attachment.mediaType,
        url: attachment.storageUrl,
      }));

      void handleSubmit(
        payload.text,
        [],
        prebuiltParts.length ? prebuiltParts : undefined,
        payload.attachments.length ? payload.attachments : undefined,
      ).catch((error: unknown) => {
        console.error('Failed to submit initial chat payload:', error);
      });
    } catch (error) {
      console.error('Failed to process initial chat payload:', error);
    }
  }, [authChecked, id, handleSubmit]);

  // Auto-scroll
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
            (found, msg, i) =>
              found !== -1 ? found : msg.role === 'assistant' ? i : -1,
            -1,
          );
          return messages.map((msg, i) => {
            const textContent = getTextContent(
              msg.parts as Array<{ type: string; text?: string }>,
            );
            const nextRole = messages[i + 1]?.role;
            const showDivider = nextRole === 'user' && msg.role === 'assistant';
            return (
              <MessageBubble
                key={msg.id}
                message={{
                  id: msg.id,
                  role: msg.role as 'user' | 'assistant',
                  content: textContent,
                  parts: msg.parts as Array<
                    Record<string, unknown> & { type: string }
                  >,
                  createdAt: (msg.metadata as MessageMetadata | undefined)
                    ?.createdAt
                    ? new Date((msg.metadata as MessageMetadata).createdAt!)
                    : undefined,
                }}
                showDivider={showDivider}
                isLast={i === lastAssistantIdx}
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
