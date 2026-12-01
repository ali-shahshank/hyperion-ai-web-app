'use client';

import '../globals.css';
import Nav from '@/components/Nav';
import Box from '@mui/material/Box';
import PrimaryHeading from '@/components/PrimaryHeading';
import IconCard from '@/components/IconCard';
import Footer from '@/components/Footer';
import ButtonSecondary from '@/components/ButtonSecondary';
import Image from 'next/image';
import Stack from '@mui/material/Stack';
import SectionHeading from '@/components/SectionHeading';
import PanelCard from '@/components/PanelCard';

export default function ProductPage() {
  return (
    <>
      <Nav />
      <Box
        sx={{
          gap: '24px',
          m: '0px',
          px: { xs: '16px', sm: '16px', md: '24px', lg: '24' },
          py: { xs: '40px', sm: '48px', md: '64px', lg: '64' },
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'column', md: 'row', lg: 'row' },
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Stack
          spacing={3}
          sx={{
            m: 0,
            px: { xs: '0px', sm: '0px', md: '48px', lg: '48px' },
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: { xs: 'center', sm: 'center', md: 'start' },
          }}
        >
          <PrimaryHeading
            heading="Industry Agnostic Toolkit"
            subheading="Leveraging cutting-edge AI technologies — delivering unparalleled performance."
          />
          <ButtonSecondary
            label="Get Started"
            href="/sign-up"
          />
        </Stack>
        <Box
          sx={{
            position: 'relative',
            height: '100%',
            width: '100%',
            borderRadius: '16px',
            overflow: 'hidden',
          }}
        >
          <Image
            src="/simple.png"
            alt="placeholder image"
            style={{ objectFit: 'cover' }}
            loading="eager"
            height={460}
            width={800}
            style={{ objectFit: 'cover' }}
            loading="eager"
          />
        </Box>
      </Box>
      {/* Product Details */}
      <Box
        sx={{
          px: { xs: '16px', sm: '16px', md: '24px', lg: '24' },
          py: { xs: '40px', sm: '48px', md: '64px', lg: '64' },
        }}
      >
        <SectionHeading
          eyebrow="Solutions"
          heading="10X your productivity"
          subheading="All in one platform for streamlining complex workflows."
        />
        <IconCard />
      </Box>
      {/* Panel Card */}
      <Box>
        <PanelCard
          src="/simple.png"
          alt="placeholder image"
          eyebrow="PRODUCT HIGHLIGHT"
          title="Built for Performance"
          description="We leverage infrence native architecture to deliver unparaleled performance and accuracy. Ensuring our solutions are optimized for different use cases accross diverse industires."
        />
      </Box>
      <Footer />
    </>
  );
}
