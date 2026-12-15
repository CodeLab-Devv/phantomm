import About from '@/components/About';
import Footer from '@/components/Footer';
import Hero from '@/components/Hero';
import { LiveRosterProvider } from '@/components/LiveRoster';
import Navbar from '@/components/Navbar';
import Roster from '@/components/Roster';
import { getRoster } from '@/lib/roster';

export const dynamic = 'force-dynamic';

export default async function Page() {
  return (
    <LiveRosterProvider initial={await getRoster()}>
      <Navbar />
      <Hero />
      <About>
        <Roster />
        <Footer />
      </About>
    </LiveRosterProvider>
  );
}
