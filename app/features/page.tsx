import Box from '@mui/material/Box';
import SectionHeading from '@/components/SectionHeading';
import FeatureCard from '@/components/FeatureCard';

export default function Features() {
  return (
    <Box
      component="section"
      aria-label="features"
      sx={{
        py: { xs: '40px', sm: '48px', md: '64px' },
        px: { xs: '16px', sm: '16px', md: '24px' },
        backgroundColor: '#f7f7f7',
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
