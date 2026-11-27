'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Image from 'next/image';

export interface PanelCard {
  src: string;
  alt: string;
  eyebrow: string;
  title: string;
  description: string;
}

export default function PanelCard({
  src,
  alt,
  eyebrow,
  title,
  description,
  ...props
}: PanelCard) {
  return (
    <Box
      sx={{
        m: { xs: '16px', sm: '16px', md: '24px', lg: '24px' },
        px: { xs: '16px', sm: '16px', md: '24px', lg: '24px' },
        py: { xs: '16px', sm: '16px', md: '48px', lg: '48px' },
        display: { xs: 'column', sm: 'column', md: 'flex', lg: 'flex' },
        alignContent: 'center',
        backgroundColor: 'rgb(0,0,0)',
        border: 'divider',
        borderRadius: '16px',
      }}
    >
      <Stack sx={{ width: '100%' }}>
        <Image
          src={src}
          alt={alt}
          {...props}
          height={800}
          width={800}
          loading={'eager'}
          style={{ borderRadius: '16px' }}
        />
      </Stack>

      <Stack
        sx={{
          width: '100%',
          m: '0px',
          px: { xs: '0px', sm: '0px', md: '48px', lg: '48px' },
          py: { xs: '24px', sm: '24px', md: '24px', lg: '24px' },
          justifyContent: { xs: 'start', sm: 'start', md: 'center' },
        }}
      >
        <Typography
          variant="body1"
          component="h6"
          sx={{
            fontSize: { xs: '12px', sm: '14px', md: '14px' },
            letterSpacing: '0.3px',
            textTransform: 'uppercase',
            color: 'rgb(255,255,255,0.4)',
            mb: 1,
          }}
        >
          {eyebrow}
        </Typography>
        <Typography
          variant="h4"
          component="h1"
          sx={{
            fontSize: { xs: '24px', sm: '24px', md: '32px', lg: '32px' },
            color: 'white',
            textTransform: 'none',
            mb: '24px',
          }}
        >
          {title}
        </Typography>
        <Typography
          variant="body1"
          component="p"
          sx={{
            fontSize: { xs: '16px', sm: '16px', md: '16px', lg: '16px' },
            color: 'rgba(255,255,255,0.7)',
          }}
        >
          {description}
        </Typography>
      </Stack>
    </Box>
  );
}
