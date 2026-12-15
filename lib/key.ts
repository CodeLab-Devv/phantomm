import { createHmac } from 'node:crypto';

/**
 * Chiave con cui il sito si fa riconoscere dal bot, che la ricava dallo stesso token.
 * Dalla chiave non si puo' risalire al token: online basta BOT_KEY, il token resta sul PC.
 */
export function botKey(env: NodeJS.ProcessEnv): string | null {
  if (env.BOT_KEY?.trim()) return env.BOT_KEY.trim();
  const token = env.DISCORD_BOT_TOKEN?.trim();
  return token ? createHmac('sha256', token).update('phantomm-roster').digest('hex') : null;
}
