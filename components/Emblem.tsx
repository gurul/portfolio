import type { BenchSlug, Slug } from "@/lib/content";

// One drawn card per project, 160 x 200. Used in the hero, the index and the
// "next" footers, so every project has one mark everywhere.

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function Strip() {
  const tones = ["#d9a679", "#c98d68", "#e0b589", "#b97f63"];
  return (
    <>
      <rect width="160" height="200" fill="#f1efea" />
      <g transform="rotate(7 80 100)">
        <rect x="52" y="14" width="62" height="176" fill="#d8d4cb" />
        <rect x="48" y="10" width="62" height="176" fill="#0c0c0b" />
        {tones.map((t, i) => (
          <g key={t} transform={`translate(54 ${17 + i * 39})`}>
            <rect width="50" height="35" fill={t} />
            <g fill="#2b1a14">
              <circle cx={17 + (i % 2) * 2} cy="16" r="6.5" />
              <path d="M5 35c0-9 5-13 12-13s12 4 12 13z" />
            </g>
            <g fill="#5d2f24">
              <circle cx={35 - (i > 1 ? 3 : 0)} cy={18 - (i % 2) * 2} r="6" />
              <path d="M23 35c0-8 5-12 12-12s12 4 12 12z" />
            </g>
          </g>
        ))}
        <rect x="54" y="174" width="26" height="3" fill="#f1efea" />
        <rect x="98" y="172" width="7" height="7" fill="#f1efea" />
      </g>
    </>
  );
}

function Eyes() {
  return (
    <>
      <rect width="160" height="200" fill="#000" />
      <g className="emblem-eyes" fill="#fff">
        <rect x="36" y="76" width="36" height="46" rx="13" />
        <rect x="88" y="76" width="36" height="46" rx="13" />
      </g>
    </>
  );
}

function Hand() {
  return (
    <>
      <rect width="160" height="200" fill="#e9ece9" />
      <rect x="26" y="34" width="108" height="36" rx="18" fill="none" stroke="#17434a" strokeWidth="5" />
      <g transform="translate(58 66) rotate(-8 30 50)" fill="#17434a">
        <rect x="16" y="0" width="17" height="66" rx="8.5" />
        <rect x="33" y="36" width="16" height="36" rx="8" />
        <rect x="49" y="42" width="15" height="32" rx="7.5" />
        <rect x="64" y="50" width="13" height="28" rx="6.5" />
        <path d="M16 54h61v24c0 20-12 32-30 32S18 100 12 88L0 68c-4-8 6-14 12-7l4 5z" />
      </g>
      <rect x="77" y="69" width="9" height="11" rx="4.5" fill="#a9e7ee" transform="rotate(-8 82 74)" />
    </>
  );
}

function Lily() {
  const petal = "M0 0C-25-20-23-58 0-82C23-58 25-20 0 0Z";
  return (
    <>
      <rect width="160" height="200" fill="#3c5a47" />
      <g transform="translate(80 102)">
        {[60, 180, 300].map((a) => (
          <path key={a} d={petal} transform={`rotate(${a})`} fill="#dfe3cf" />
        ))}
        {[0, 120, 240].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d={petal} fill="#fbf9ee" />
            <path d="M0-8V-66" stroke="#e6cf9f" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        ))}
        {range(6).map((i) => (
          <g key={i} transform={`rotate(${i * 60 + 30})`}>
            <path d="M0 0V-27" stroke="#a9b583" strokeWidth="1.6" />
            <ellipse cy="-30" rx="5" ry="2.4" fill="#c4552d" />
          </g>
        ))}
        <circle r="5" fill="#8f9f5f" />
      </g>
    </>
  );
}

function Harbor() {
  const sq: [number, number, number][] = [[125, 48, 70], [55, 118, 70], [271, 48, 70], [342, 118, 70], [168, 163, 66], [233, 228, 66], [55, 265, 70], [125, 335, 70], [342, 265, 70], [271, 335, 70]];
  return (
    <>
      <rect width="160" height="200" fill="#1a1a1a" />
      <g>
      <g transform="translate(18 39) scale(.266)" fill="#fff">
        {sq.map(([x, y, w]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={w} height={w} rx="8" fill={w === 66 ? "#f5c518" : "#fff"} />
        ))}
      </g>
      </g>
    </>
  );
}

function Slides() {
  const w = [14, 44, 22, 8, 32];
  let x = 8;
  return (
    <>
      <rect width="160" height="200" fill="#000" />
      {w.map((v, i) => {
        const at = x;
        x += v + 6;
        return <rect key={i} x={at} y="58" width={v} height="84" fill={i === 1 ? "#fff" : "#8a8a8a"} />;
      })}
    </>
  );
}

function Notes() {
  return (
    <>
      <rect width="160" height="200" fill="#e8553a" />
      <rect x="46" y="44" width="78" height="100" fill="#f6c9ba" transform="rotate(9 85 94)" />
      <rect x="42" y="50" width="78" height="100" fill="#fbe5dc" transform="rotate(-6 81 100)" />
      <g transform="translate(40 52)">
        <rect width="80" height="102" fill="#fffdf8" />
        <g stroke="#1a0d09" strokeWidth="4.5" strokeLinecap="round">
          <path d="M12 20h44M12 52h54M12 68h38" />
          <path d="M12 36h50" opacity=".28" />
        </g>
        <path d="M9 37.500l56-3" stroke="#e8553a" strokeWidth="3" strokeLinecap="round" />
      </g>
    </>
  );
}

function Arm() {
  return (
    <>
      <rect width="160" height="200" fill="#0d5c4f" />
      <ellipse cx="68" cy="165" rx="48" ry="6" fill="#094438" />
      <g fill="none" stroke="#f3ead6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M62 148 48 96" strokeWidth="17" />
        <path d="M48 96 98 62" strokeWidth="14" />
        <path d="M98 62 116 92" strokeWidth="11" />
        <path d="M116 92l-9 12 5 13M116 92l13 7-1 14" strokeWidth="5.500" />
      </g>
      <path d="M38 164v-9c0-8 6-13 14-13h20c8 0 14 5 14 13v9z" fill="#f3ead6" />
      <g fill="#14201d">
        <circle cx="62" cy="147" r="7" />
        <circle cx="48" cy="96" r="6.500" />
        <circle cx="98" cy="62" r="5.500" />
        <circle cx="116" cy="92" r="4" />
      </g>
      <rect x="110" y="146" width="18" height="18" fill="#f26a3d" />
    </>
  );
}

function Car() {
  return (
    <>
      <rect width="160" height="200" fill="#ffd02e" />
      <g transform="rotate(14 80 100)">
        <g fill="#1b1a17">
          <rect x="34" y="52" width="19" height="36" rx="5" />
          <rect x="107" y="52" width="19" height="36" rx="5" />
          <rect x="34" y="116" width="19" height="36" rx="5" />
          <rect x="107" y="116" width="19" height="36" rx="5" />
          <rect x="50" y="42" width="60" height="120" rx="16" />
        </g>
        <rect x="58" y="44" width="44" height="14" rx="4" fill="#3f7fd6" />
        <circle cx="70" cy="51" r="5" fill="#e9eef5" />
        <circle cx="90" cy="51" r="5" fill="#e9eef5" />
        <rect x="58" y="76" width="44" height="58" rx="5" fill="#ffd02e" />
        <circle cx="68" cy="96" r="4" fill="#1b1a17" />
        <circle cx="92" cy="96" r="4" fill="#1b1a17" />
        <circle cx="64" cy="112" r="5.500" fill="#e0442e" />
        <circle cx="96" cy="112" r="5.500" fill="#e0442e" />
      </g>
    </>
  );
}

function Bracket() {
  return (
    <>
      <rect width="160" height="200" fill="#7f7bea" />
      <g strokeLinejoin="round">
        <path d="M34 128 84 156l44-25-50-28z" fill="#fff" />
        <path d="M34 128v16l50 28v-16z" fill="#c9c7fb" />
        <path d="M84 156v16l44-25v-16z" fill="#9d9af3" />
        <path d="M34 128V70c0-10 8-14 17-9l10 6c9 5 17 16 17 26v10l-44 25z" fill="#e6e5ff" />
        <path d="M34 70c0-10 8-14 17-9l10 6 12-7-10-6c-9-5-17-1-29 7z" fill="#fff" />
        <path d="M61 67c9 5 17 16 17 26v10l12-7V86c0-10-8-21-17-26z" fill="#9d9af3" />
      </g>
      <ellipse cx="55" cy="91" rx="9" ry="13" fill="#4a46b5" transform="rotate(-20 55 91)" />
      <ellipse cx="93" cy="131" rx="12" ry="7" fill="#4a46b5" />
    </>
  );
}

function Dial() {
  return (
    <>
      <rect width="160" height="200" fill="#d9d6cf" />
      <circle cx="84" cy="106" r="58" fill="#c2beb5" />
      <circle cx="80" cy="100" r="58" fill="#1b1b1d" />
      <circle cx="80" cy="100" r="44" fill="#f2634a" />
      <path d="M36 100a44 44 0 0 1 88 0z" fill="#f7a13c" />
      <circle cx="80" cy="100" r="15" fill="#fff3dd" />
      <path d="M41.500 134a51 51 0 1 1 70 7" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </>
  );
}

function Log() {
  const rows = [70, 92, 54, 104, 82, 100, 46, 66];
  return (
    <>
      <rect width="160" height="200" fill="#0f1714" />
      {rows.map((w, i) => (
        <g key={i} transform={`translate(24 ${36 + i * 17})`}>
          <rect width="10" height="6" fill={i === 5 ? "#ff5d47" : "#46d08a"} />
          <rect x="18" width={w - (i === 5 ? 0 : 6)} height="6" fill={i === 5 ? "#ff5d47" : i > 5 ? "#e8efe9" : "#5d6c64"} />
        </g>
      ))}
    </>
  );
}

function Lens() {
  return (
    <>
      <rect width="160" height="200" fill="#a9cdee" />
      <path d="M62 138h36l10 34H52z" fill="#3b4652" />
      <rect x="44" y="168" width="72" height="9" rx="4.500" fill="#242c34" />
      <circle cx="80" cy="92" r="54" fill="#242c34" />
      <circle cx="80" cy="92" r="40" fill="#3b4652" />
      <circle cx="80" cy="92" r="30" fill="#11161b" />
      <circle cx="80" cy="92" r="17" fill="#2d5f8f" />
      <circle cx="71" cy="82" r="6" fill="#fff" />
      <circle cx="118" cy="58" r="3.500" fill="#ff5d47" />
    </>
  );
}

function Landmarks() {
  const f: [number, number][][] = [
    [[78, 160], [56, 142], [42, 122], [32, 106], [24, 92]],
    [[78, 160], [60, 108], [54, 80], [51, 62], [49, 44]],
    [[78, 160], [78, 104], [78, 72], [78, 52], [78, 32]],
    [[78, 160], [95, 108], [101, 80], [104, 62], [107, 45]],
    [[78, 160], [110, 118], [121, 98], [127, 84], [133, 70]],
  ];
  return (
    <>
      <rect width="160" height="200" fill="#16235c" />
      <g fill="none" stroke="#7fe3ea" strokeWidth="3" strokeLinejoin="round">
        {f.map((p, i) => (
          <polyline key={i} points={p.join(" ")} />
        ))}
        <polyline points="60,108 78,104 95,108 110,118" />
      </g>
      <g fill="#fff">
        {f.flatMap((p, i) => p.map(([x, y], j) => <circle key={`${i}${j}`} cx={x} cy={y} r={j === 4 ? 5.5 : 4} />))}
      </g>
    </>
  );
}

const DRAW: Record<Slug | BenchSlug, () => React.JSX.Element> = {
  storeybox: Strip, eve: Eyes, handyman: Hand, heylily: Lily, harborline: Harbor, slideflow: Slides, debrief: Notes,
  so101: Arm, pika: Car, gencad: Bracket, knob: Dial, hwlog: Log, cameraboi: Lens, leap: Landmarks,
};

export default function Emblem({ slug, fit = false }: { slug: Slug | BenchSlug; /** show the whole card instead of filling the box */ fit?: boolean }) {
  const Draw = DRAW[slug];
  return (
    <svg className={`emblem emblem-${slug}`} viewBox="0 0 160 200" width="100%" height="100%" preserveAspectRatio={fit ? "xMidYMid meet" : "xMidYMid slice"} aria-hidden="true" focusable="false">
      <Draw />
    </svg>
  );
}
