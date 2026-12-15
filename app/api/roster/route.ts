import { getRoster } from '@/lib/roster';

export const dynamic = 'force-dynamic';

// Vercel riusa la stessa risposta per 3 secondi: piu' visitatori insieme fanno lavorare il sito una volta sola
const headers = {
  'Cache-Control': 'no-store',
  'Vercel-CDN-Cache-Control': 'public, s-maxage=3',
};

export async function GET() {
  return Response.json(await getRoster(), { headers });
}
