import About from '@/components/About';
import ClawIntro from '@/components/ClawIntro';
import Footer from '@/components/Footer';
import GhostTrail from '@/components/GhostTrail';
import Hero from '@/components/Hero';
import { LiveRosterProvider } from '@/components/LiveRoster';
import Navbar from '@/components/Navbar';
import Roster from '@/components/Roster';
import Wall from '@/components/Wall';
import { getRoster } from '@/lib/roster';

export const dynamic = 'force-dynamic';

export default async function Page() {
  return (
    <LiveRosterProvider initial={await getRoster()}>
      <Wall />
      <Navbar />
      <Hero />
      <About>
        <Roster />
        <Footer />
      </About>
      <GhostTrail />
      <ClawIntro />
    </LiveRosterProvider>
  );
}
