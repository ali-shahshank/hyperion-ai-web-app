'use client';

import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';

interface AttachmentPreviewModalProps {
  open: boolean;
  onClose: () => void;
  filename?: string;
  mediaType: string;
  url: string;
}

export default function AttachmentPreviewModal({
  open,
  onClose,
  filename,
  mediaType,
  url,
}: AttachmentPreviewModalProps) {
  const isImage = mediaType.startsWith('image/');
  const isPdf = mediaType === 'application/pdf';
  const hasUrl = !!url;

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename ?? 'attachment';
    a.click();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pr: 1,
        }}
      >
        <Typography
          sx={{
            fontSize: 14,
            fontWeight: 600,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {filename ?? 'Attachment'}
        </Typography>
        <Box sx={{ display: 'flex', gap: 0.5, flexShrink: 0 }}>
          {hasUrl && (
            <Tooltip title="Download">
              <IconButton
                size="small"
                onClick={handleDownload}
                aria-label="Download file"
              >
                <DownloadIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title="Close">
            <IconButton
              size="small"
              onClick={onClose}
              aria-label="Close preview"
            >
              <CloseIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </DialogTitle>
      <DialogContent sx={{ p: 2 }}>
        {!hasUrl ? (
          <Box sx={{ py: 4, textAlign: 'center' }}>
            <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>
              Preview not available after page reload.
            </Typography>
          </Box>
        ) : isImage ? (
          <Box
            component="img"
            src={url}
            alt={filename ?? 'attachment'}
            sx={{
              width: '100%',
              maxHeight: '70vh',
              objectFit: 'contain',
              borderRadius: 1,
            }}
          />
        ) : isPdf ? (
          <Box
            component="iframe"
            src={url}
            title={filename ?? 'PDF preview'}
            sx={{
              width: '100%',
              height: '70vh',
              border: 'none',
              borderRadius: 1,
            }}
          />
        ) : (
          <Box sx={{ py: 4, textAlign: 'center' }}>
            <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>
              No preview for this file type.
            </Typography>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}
