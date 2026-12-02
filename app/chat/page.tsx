'use client';

import { useRouter } from 'next/navigation';
import { useTransition, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import SummarizeIcon from '@mui/icons-material/Summarize';
import EmailIcon from '@mui/icons-material/Email';
import DescriptionIcon from '@mui/icons-material/Description';
import ListAltIcon from '@mui/icons-material/ListAlt';
import PromptInput from '@/components/PromptInput';
import { createChat } from '@/lib/actions';
import { createClient } from '@/lib/supabase/client';
import { uploadChatFile } from '@/lib/uploadChatFile';

const capabilities = [
  { label: 'Summarize meeting', icon: <SummarizeIcon sx={{ fontSize: 14 }} /> },
  { label: 'Process email', icon: <EmailIcon sx={{ fontSize: 14 }} /> },
  {
    label: 'Analyze document',
    icon: <DescriptionIcon sx={{ fontSize: 14 }} />,
  },
  { label: 'Create action plan', icon: <ListAltIcon sx={{ fontSize: 14 }} /> },
];

export default function ChatPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Handle prompt submission
  const handleSubmit = (message: string, files: File[] = []) => {
    setError(null);
    startTransition(async () => {
      const result = await createChat(message.slice(0, 60) || 'New Chat');
      if (result?.error || !result?.data?.id) {
        setError('Failed to start chat. Please try again.');
        return;
      }
      const chatId = result.data.id;
      try {
        type InitAttachment = {
          filename: string;
          mediaType: string;
          storageUrl: string;
        };
        let attachments: InitAttachment[] = [];

        if (files.length > 0) {
          const supabase = createClient();
          const {
            data: { user },
          } = await supabase.auth.getUser();
          if (user) {
            const urls = await Promise.all(
              files.map((f) => uploadChatFile(f, user.id, chatId)),
            );
            attachments = files.map((f, i) => ({
              filename: f.name,
              mediaType: f.type,
              storageUrl: urls[i],
            }));
          }
        }

        sessionStorage.setItem(
          `chat_init_${chatId}`,
          JSON.stringify({ text: message, attachments }),
        );
      } catch {
        // non-fatal — chat still navigates; message will send without attachments
      }
      router.push(`/chat/${chatId}`);
    });
  };

  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        px: 3,
        pb: 4,
        gap: 3,
      }}
    >
      {/* Greeting */}
      <Box sx={{ textAlign: 'center', mb: 1 }}>
        <Typography
          sx={{
            fontSize: { xs: 24, md: 32 },
            fontWeight: 700,
            color: 'text.primary',
            mb: 1,
          }}
        >
          Good day.
        </Typography>
        <Typography
          sx={{
            fontSize: { xs: 14, md: 16 },
            color: 'text.secondary',
            maxWidth: 480,
          }}
        >
          What would you like to work on today?
        </Typography>
      </Box>

      {/* Error */}
      {error && (
        <Alert
          severity="error"
          onClose={() => setError(null)}
          sx={{ width: '100%', maxWidth: 768 }}
        >
          {error}
        </Alert>
      )}

      {/* Prompt Input */}
      <Box sx={{ width: '100%', maxWidth: 768, position: 'relative' }}>
        <PromptInput
          onSubmit={handleSubmit}
          isLoading={isPending}
          placeholder="Message Hyperion..."
        />
        {isPending && (
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              right: 48,
              transform: 'translateY(-50%)',
            }}
          >
            {/* <CircularProgress
              size={16}
              thickness={5}
            /> */}
          </Box>
        )}
      </Box>

      {/* Capability chips — desktop only */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          gap: 1,
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}
      >
        {capabilities.map((cap) => (
          <Chip
            key={cap.label}
            label={cap.label}
            icon={cap.icon}
            size="small"
            onClick={() => !isPending && handleSubmit(cap.label)}
            disabled={isPending}
            sx={{
              fontSize: 12,
              bgcolor: 'action.hover',
              color: 'text.secondary',
              border: '1px solid',
              borderColor: 'divider',
              cursor: isPending ? 'default' : 'pointer',
              '&:hover': {
                bgcolor: 'action.selected',
              },
            }}
          />
        ))}
      </Box>
    </Box>
  );
}
