'use client';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import GroupIcon from '@mui/icons-material/Group';
import GroupsIcon from '@mui/icons-material/Groups';
import AccessibilityIcon from '@mui/icons-material/Accessibility';
import { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import EmailIcon from '@mui/icons-material/Email';

const data = [
  {
    icon: <EmailIcon />,
    title: 'Summarize Emails',
    description:
      'Streamline your inbox, summarize emails and draft new responses.',
  },
  {
    icon: <AccessibilityIcon />,
    title: 'Manage Docs',
    description: 'Analyze documents, extract data and gain valuable insight.',
  },
  {
    icon: <GroupIcon />,
    title: 'E-Sign Documents',
    description:
      'Seamlessly review, share and E-sign documents with curated templates.',
  },
  {
    icon: <GroupsIcon />,
    title: 'Manage Meetings',
    description: 'Effortlessly summarize and transcribe meetings with STT.',
  },
  {
    icon: <GroupIcon />,
    title: 'Conversational AI',
    description:
      'Advance STT and TTS capabilities with support for 10+ languages.',
  },
  {
    icon: <GroupIcon />,
    title: 'Create Action Items',
    description: 'Seamlessly create action items from meetings and documents.',
  },
];

export interface DataProps {
  icon: ReactNode;
  title: string;
  description: string;
}

export default function IconCard() {
  return (
    <>
      <Grid
        container
        spacing={2}
      >
        {data.map((data: DataProps) => (
          <Grid
            key={data.title}
            size={{ xs: 12, sm: 6, md: 4, lg: 4 }}
          >
            <Card
              sx={{
                p: 2,
                borderRadius: 2,
                '&:hover': {
                  backgroundColor: 'rgba(0,0,0,0.04)',
                },
              }}
            >
              <Stack spacing={3}>
                <Box>{data.icon}</Box>
                <Typography
                  variant="h4"
                  component="h1"
                  sx={{ fontSize: '24px', color: 'text.secondary' }}
                >
                  {data.title}
                </Typography>
                <Typography
                  variant="body1"
                  component="p"
                  sx={{ color: 'text.primary' }}
                >
                  {data.description}
                </Typography>
              </Stack>
            </Card>
          </Grid>
        ))}
      </Grid>
    </>
  );
}
