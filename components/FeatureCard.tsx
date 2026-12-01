'use client';

import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import CardActionArea from '@mui/material/CardActionArea';
import Grid from '@mui/material/Grid';

// Card item interface
interface FeatureCardItem {
  image: string;
  href: string;
  title: string;
  description: string;
}

// Card data
const cardData: FeatureCardItem[] = [
  {
    image: '/simple.png',
    href: '/',
    title: 'Recap Meetings',
    description:
      'Automatically summarize meetings, capture decisions, and generate clear action items.',
  },
  {
    image: '/simple.png',
    href: '/',
    title: 'Streamline Your Inbox',
    description:
      'Summarize emails, extract key insights, and efficiently draft or edit responses instantly.',
  },
  {
    image: '/simple.png',
    href: '/',
    title: 'Document Understanding',
    description:
      'Seamlessly extract data from documents and images. Analyze and export results.',
  },
  // {
  //   image: '/simple.png',
  //   href: '/',
  //   title: 'Create Action Items',
  //   description:
  //     'Increase productivity by automating task creation, enabling you to focus on what matters most.',
  // },
];

// Single card component
function FeatureCard({ image, href, title, description }: FeatureCardItem) {
  return (
    <Card
      sx={{
        width: '100%',
        backgroundColor: 'var(--background-primary)',
        borderRadius: '16px',
      }}
    >
      <CardActionArea href={href}>
        <CardMedia
          component="img"
          height="160"
          image={image}
          alt={title}
        />
        <CardContent>
          <Typography
            gutterBottom
            variant="h6"
            component="h3"
            sx={{ fontWeight: '400' }}
          >
            {title}
          </Typography>
          <Typography variant="body2">{description}</Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

// Grid wrapper
export default function FeatureCardGrid() {
  return (
    <Grid
      container
      spacing={{ xs: 2, sm: 2, md: 2, lg: 2 }}
      sx={{
        px: { xs: '0px', sm: '0px', md: '64px' },
        py: { xs: '0px', sm: '0px', md: '0px' },
      }}
    >
      {cardData.map((card) => (
        <Grid
          key={card.title}
          size={{ xs: 12, sm: 6, md: 4, lg: 4 }}
        >
          <FeatureCard {...card} />
        </Grid>
      ))}
    </Grid>
  );
}
