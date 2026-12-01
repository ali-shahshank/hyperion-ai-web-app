import type { Metadata } from 'next';
import Hero from '@/components/Hero';
import Footer from '@/components/Footer';
import Nav from '@/components/Nav';
import Features from '@/components/Features';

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
      <Hero />
      <Features />
      <Footer />
    </>
  );
}
