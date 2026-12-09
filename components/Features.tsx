import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import SectionHeading from './SectionHeading';
import FeatureCard from '@/components/FeatureCard';

export default function Features() {
  return (
    <Box
      sx={{
        px: { xs: '16px', sm: '16px', md: '24px', lg: '24px' },
        py: { xs: '40px', sm: '48px', md: '48px', lg: '64px' },
      }}
    >
      <SectionHeading
        eyebrow="Features"
        heading="Supercharge your workflow"
        subheading="10x your productivity with enterprise grade AI tools."
      />
      <FeatureCard />
    </Box>
  );
}
