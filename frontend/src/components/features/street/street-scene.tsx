import { Autorickshaw, MedicalStore, Skyline, Tenement, Tree } from "./street-parts";

const GROUND = 366;
/** Drawn past the left edge so the street also fills very wide screens. */
const FAR_LEFT = -1600;

/** A neighbourhood chemist next to a quack's painted ad, struck out. Decorative: the page says all of this in words. */
export function StreetScene({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1600 400" aria-hidden="true" focusable="false" className={`max-w-none overflow-visible ${className ?? ""}`}>
      <Skyline />
      <Tree x={742} y={GROUND} />
      <g stroke="#23302f" fill="none">
        <path d="M838 366V74" strokeWidth="9" />
        <path d="M806 96h64M812 116h52" strokeWidth="5" />
        <path d="M808 94C560 140 240 128-400 70M866 94C1080 150 1330 120 1600 58M814 114C560 164 240 150-400 96M862 114C1090 172 1340 142 1600 78" strokeWidth="1.8" />
      </g>
      <MedicalStore x={880} y={GROUND} />
      <Tenement x={1262} y={GROUND} />
      <rect x={FAR_LEFT} y={GROUND} width="3200" height="34" fill="#4b5152" />
      {Array.from({ length: 80 }, (_, i) => (
        <rect key={i} x={FAR_LEFT + i * 40} y={GROUND - 6} width="40" height="12" fill={i % 2 ? "#ffd21f" : "#1d2322"} />
      ))}
      <Autorickshaw x={1286} y={394} />
    </svg>
  );
}
