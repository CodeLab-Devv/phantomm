import { getRoster } from '@/lib/roster';

export const dynamic = 'force-dynamic';

// Vercel riusa la stessa risposta per un secondo: piu' visitatori insieme fanno lavorare il sito una volta sola
const headers = {
  'Cache-Control': 'no-store',
  'Vercel-CDN-Cache-Control': 'public, s-maxage=1',
};

export async function GET(request: Request) {
  const version = new URL(request.url).searchParams.get('v') ?? undefined;
  return Response.json(await getRoster(version), { headers });
}
