interface Place {
  x: number;
  y: number;
}

const SKYLINE = [
  [0, 118, 90], [96, 150, 70], [172, 96, 110], [290, 134, 84], [380, 170, 66], [452, 120, 120], [580, 158, 80], [668, 110, 96],
  [770, 176, 92], [868, 210, 120], [1000, 190, 100], [1110, 226, 90], [1210, 200, 110], [1330, 236, 100], [1440, 206, 160],
] as const;
const BOXES = ["#c8161d", "#f4efe0", "#1c4fa1", "#ffd21f", "#2f7d5b", "#f4efe0", "#d96b2b"];

export function Skyline() {
  return (
    <g fill="#7fbfc6">
      {SKYLINE.map(([x, height, width]) => (
        <g key={x}>
          <rect x={x} y={366 - height} width={width} height={height} />
          <rect x={x + width * 0.55} y={366 - height - 20} width="26" height="16" rx="3" />
          <path d={`M${x + width * 0.55 + 4} ${366 - height}v-6m18 6v-6`} stroke="#7fbfc6" strokeWidth="3" />
        </g>
      ))}
    </g>
  );
}

export function Tree({ x, y }: Place) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-9 0C-4-60-12-96-30-128M-4-70C6-98 22-110 36-134" stroke="#5b4030" strokeWidth="13" fill="none" strokeLinecap="round" />
      <path d="M-86-128c-12-30 14-52 34-48 4-30 44-40 62-18 26-12 54 6 50 32 24 8 26 42 2 50-14 20-46 20-58 6-18 16-48 12-56-4-16 6-32-2-34-18z" fill="#2f7d5b" />
      <path d="M-60-140c4-14 18-18 28-12M-4-168c10-10 26-8 32 2M20-124c12 4 24 0 28-8" stroke="#1f5c42" strokeWidth="5" fill="none" strokeLinecap="round" />
    </g>
  );
}

export function MedicalStore({ x, y }: Place) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect y="-262" width="372" height="262" fill="#e9b44c" />
      <rect x="-8" y="-272" width="388" height="14" fill="#b9822a" />
      <rect x="12" y="-246" width="348" height="68" fill="#17513a" stroke="#0f3526" strokeWidth="4" />
      <path d="M36-219h12v-12h14v12h12v14H62v12H48v-12H36z" fill="#ffffff" />
      <text x="92" y="-201" fontFamily="var(--font-sign)" fontSize="37" fill="#ffd21f">मेडिकल स्टोर</text>
      <rect x="22" y="-160" width="328" height="160" fill="#3a2b22" />
      {[0, 1, 2].map((row) => (
        <g key={row}>
          {Array.from({ length: 17 }, (_, i) => (
            <rect key={i} x={34 + i * 18} y={-128 + row * 34 - ((i * 7 + row * 5) % 9)} width="13" height={18 + ((i * 7 + row * 5) % 9)} fill={BOXES[(i * 3 + row * 2) % BOXES.length]} />
          ))}
          <rect x="28" y={-110 + row * 34} width="316" height="4" fill="#a97a3e" />
        </g>
      ))}
      <g>
        <circle cx="232" cy="-90" r="15" fill="#8a5436" />
        <path d="M217-94c0-20 30-20 30 0-8-6-22-6-30 0z" fill="#1d1714" />
        <path d="M204-34c0-28 12-40 28-40s28 12 28 40z" fill="#ffffff" />
      </g>
      <rect x="22" y="-44" width="328" height="44" fill="#d8dfd6" />
      <rect x="16" y="-50" width="340" height="9" fill="#8c5a2b" />
      <text x="62" y="-14" fontFamily="var(--font-sign)" fontSize="21" fill="#17513a">डॉक्टर का पर्चा साथ लाएं</text>
      <g>
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d={`M${14 + i * 34.4}-172h34.4v22q-17.2 16-34.4 0z`} fill={i % 2 ? "#ffffff" : "#c8161d"} />
        ))}
      </g>
    </g>
  );
}

export function Tenement({ x, y }: Place) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect y="-300" width="420" height="300" fill="#d9745a" />
      <rect x="-6" y="-308" width="432" height="12" fill="#a94d38" />
      {[26, 130, 234, 338].map((left) => (
        <g key={left}>
          <rect x={left} y="-278" width="58" height="56" fill="#23484c" stroke="#f4efe0" strokeWidth="6" />
          <path d={`M${left + 29}-278v56M${left}-256h58`} stroke="#f4efe0" strokeWidth="4" />
        </g>
      ))}
      <g>
        <rect x="14" y="-200" width="306" height="104" fill="#f4efe0" />
        <g fontFamily="var(--font-sign)">
          <text x="30" y="-154" fontSize="33" fill="#1c4fa1">Guaranteed cure</text>
          <text x="30" y="-114" fontSize="20" fill="#8f3b2a">Sugar, joint pain • in 7 days</text>
        </g>
        <path d="M20-108C90-142 190-150 316-190M22-186C110-172 210-138 312-106" fill="none" stroke="#c8161d" strokeWidth="9" strokeLinecap="round" />
      </g>
      <rect x="180" y="-74" width="96" height="74" fill="#1c4fa1" />
      <path d="M180-62h96M180-50h96M180-38h96M180-26h96M180-14h96" stroke="#173f80" strokeWidth="3" />
    </g>
  );
}

export function Autorickshaw({ x, y }: Place) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M8-22V-70q2-20 24-22h72q22 2 26 24l4 22 14 10v14z" fill="#2f7d5b" />
      <path d="M8-62V-72q2-20 24-22h72q20 2 25 22l2 10z" fill="#ffd21f" />
      <path d="M96-60h26l6 20H96z" fill="#cfe8ea" />
      <path d="M30-60h54v30H30z" fill="#1d2322" />
      <path d="M4-34h144v12H4z" fill="#1f5c42" />
      <circle cx="144" cy="-32" r="6" fill="#fff3b8" />
      {[32, 132].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="-13" r="14" fill="#1d2322" />
          <circle cx={cx} cy="-13" r="5" fill="#b9bdb2" />
        </g>
      ))}
    </g>
  );
}
