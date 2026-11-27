'use client';

import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export default function PrimaryHeading({
  heading,
  subheading,
}: {
  heading: string;
  subheading: string;
}) {
  return (
    <Stack
      spacing={1}
      sx={{
        width: '100%',
        textAlign: { xs: 'center', sm: 'center', md: 'start', lg: 'start' },
      }}
    >
      <Typography
        variant="h4"
        component="h1"
        sx={{
          fontSize: {
            xs: '28px',
            sm: '32px',
            md: '40px',
            lg: '40px',
          },
        }}
      >
        {heading}
      </Typography>
      <Typography
        variant="h4"
        component="p"
        sx={{
          color: 'text.secondary',
          fontSize: { xs: '16px', sm: '20px', md: '20px', lg: '20px' },
        }}
      >
        {subheading}
      </Typography>
    </Stack>
  );
}
