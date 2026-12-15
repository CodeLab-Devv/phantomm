// npm run chiave: copia negli appunti la chiave da incollare su Vercel in BOT_KEY, senza mostrarla
import { spawnSync } from 'node:child_process';
import { botKey } from '../lib/key.ts';

const key = botKey(process.env);
if (!key) {
  console.error('\n  Manca DISCORD_BOT_TOKEN nel file .env.local.\n');
  process.exit(1);
}
const { status } = spawnSync('clip', { input: key });
if (status !== 0) {
  console.error('\n  Non riesco a copiare negli appunti.\n');
  process.exit(1);
}
console.log('\n  Chiave copiata. Su Vercel incollala con Ctrl+V nel valore di BOT_KEY.\n');
