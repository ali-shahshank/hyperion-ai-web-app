import type { Metadata } from 'next';
import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import Features from './features/page';
import Footer from '@/components/Footer';
import PanelCard from '@/components/PanelCard';

export const metadata: Metadata = {
  title: 'Home',
  description:
    'A converged AI workspace built for knowledge workers. Automate meetings, emails, and documents into structured action plans.',
  openGraph: {
    title: 'Hyperion AI — The Ultimate AI Productivity Platform',
    description: 'The AI workspace built for knowledge workers.',
    url: '/',
  },
};

export default function HomePage() {
  return (
    <>
      <Nav />
      <Hero />
      <Features />
      <Footer />
    </>
  );
}
