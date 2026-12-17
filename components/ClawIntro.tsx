import { claws } from './claws';

/** L'apertura con le artigliate: la tela e, subito dietro, il suo codice (claws.ts). */
export default function ClawIntro() {
  return (
    <>
      <canvas aria-hidden="true" className="claw-intro" suppressHydrationWarning />
      <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `(${claws})()` }} />
    </>
  );
}
