'use client';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Link from '@mui/material/Link';
import Divider from '@mui/material/Divider';

const productLinks = [
  { name: 'Product', icon: '', href: '/product' },
  { name: 'Blog', icon: '', href: '/blog' },
  { name: 'Resources', icon: '', href: '/resources' },
  { name: 'Affiliates', icon: '', href: '/affiliates' },
];
const companyLinks = [
  { name: 'About', icon: '', href: '/about' },
  { name: 'Contact', icon: '', href: '/contact' },
  { name: 'FAQ', icon: '', href: '/faq' },
  { name: 'Sign Up', icon: '', href: '/sign-up' },
];

function FooterLinks({
  links,
}: {
  links: { name: string; icon: string; href: string }[];
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: { xs: 'center', sm: 'flex-start' },
        gap: '24px',
      }}
    >
      {links.map((link) => (
        <Typography
          key={link.name}
          component="a"
          href={link.href}
          sx={{
            color: 'text.secondary',
            fontSize: '16px',
            fontWeight: 400,
            lineHeight: 'normal',
            textDecoration: 'none',
            whiteSpace: 'nowrap',
            '&:hover': {
              opacity: 0.7,
              transition: 'opacity 0.3s ease-in-out',
            },
          }}
        >
          {link.name}
        </Typography>
      ))}
    </Box>
  );
}

export default function Footer() {
  return (
    <Box
      sx={{
        px: { xs: '16px', sm: '16px', md: '24px', lg: '24px' },
        py: { xs: '24px', sm: '24px', md: '32px', lg: '32px' },
        backgroundColor: 'paper',
      }}
    >
      <Box
        component="footer"
        sx={{
          width: '100%',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: { xs: 'center', sm: 'flex-start' },
          justifyContent: 'center',
          gap: '40px',
          overflow: 'hidden',
          mx: 'auto',
          p: '24px',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '16px',
          backgroundColor: 'paper',
          '&:hover': {
            backgroundColor: 'rgba(0,0,0,0.07)',
          },
        }}
      >
        <Box
          sx={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: { xs: '16px', sm: '24px' },
          }}
        >
          <Box
            component="nav"
            aria-label="Footer navigation"
            sx={{
              width: '100%',
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: 'center',
              justifyContent: { xs: 'center', sm: 'space-between' },
              gap: { xs: '16px', sm: '24px' },
            }}
          >
            <FooterLinks links={productLinks} />
            <FooterLinks links={companyLinks} />
          </Box>
        </Box>
        <Divider color="divider" />
        <Box
          sx={{
            width: '100%',
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: { xs: '16px', sm: '24px' },
          }}
        >
          <Typography
            sx={{
              color: 'text.primary',
              fontSize: { xs: '8px', sm: '12px', md: '12px' },
              fontWeight: 400,
              lineHeight: 1,
              whiteSpace: 'nowrap',
            }}
          >
            All rights reserved © Hyperion AI 2026
          </Typography>
          <Link
            href="/policy"
            sx={{ textDecoration: 'none' }}
          >
            <Typography
              sx={{
                color: 'text.primary',
                fontSize: { xs: '8px', sm: '12px', md: '12px' },
                fontWeight: 400,
                lineHeight: 1,
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                '&:hover': {
                  opacity: 0.7,
                },
              }}
            >
              Privacy Policy and Terms
            </Typography>
          </Link>
        </Box>
      </Box>
    </Box>
  );
}
