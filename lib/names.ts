/** Chiave di confronto tra nomi: ignora maiuscole, emoji, simboli e font "decorati". */
export function nameKey(name: string): string {
  const clean = name.normalize('NFKC').toLowerCase();
  return clean.replace(/[^\p{L}\p{N}]/gu, '') || clean.trim();
}

const SEPARATORS = /[[\](){}|│┃〢•·»:]|\s[-–—]\s/u;

/**
 * Riconosce il ruolo scritto nel nome: "[CEO] ball", "CEO | ball", "ball • CEO".
 * Restituisce il ruolo e il nome senza tag, oppure null.
 */
export function roleFromName(name: string, roles: string[]): { role: string; name: string } | null {
  const parts = name.split(SEPARATORS).map((p) => p.trim()).filter(Boolean);
  if (parts.length < 2) return null;

  for (const role of roles) {
    const i = parts.findIndex((p) => nameKey(p) === nameKey(role));
    if (i > -1) return { role, name: parts.filter((_, j) => j !== i).join(' ') };
  }
  return null;
}
