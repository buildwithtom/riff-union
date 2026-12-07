import styles from "./GuitarPrint.module.css";

const BODY =
  "M-19 197 C-37 210 -42 159 -61 167 C-84 177 -85 211 -70 235 C-59 256 -63 273 -85 288 C-119 312 -128 352 -112 391 C-98 426 -62 447 -7 450 C48 453 99 436 117 398 C139 355 122 317 91 288 C73 272 65 259 75 238 C90 212 88 180 77 163 C72 155 66 155 63 167 C59 188 47 213 20 199 Z";
const SOUND_HOLE =
  "M-82 293 C-88 310 -77 322 -81 337 C-84 346 -91 349 -93 344 C-96 338 -90 333 -87 335 C-88 334 -87 327 -87 325 C-84 312 -93 304 -90 293 C-87 278 -78 278 -76 284 C-74 289 -78 294 -82 293 Z";

// The spacing halves at fret twelve, as it does on an equal-tempered neck.
const FRETS = Array.from(
  { length: 21 },
  (_, i) => 324 * (1 - 2 ** (-(i + 1) / 12)),
);
const KNOBS: ReadonlyArray<readonly [number, number]> = [
  [66, 319],
  [86, 331],
  [59, 347],
  [79, 359],
];
const STRING_OFFSETS = [-12, -7.2, -2.4, 2.4, 7.2, 12];

export function GuitarPrint() {
  return (
    <svg
      viewBox="0 0 640 420"
      role="img"
      aria-labelledby="guitar-print-title"
      className={styles.print}
    >
      <title id="guitar-print-title">
        Original two-colour print of a semi-hollow electric guitar, its six
        strings running diagonally across the plate.
      </title>
      <defs>
        <pattern
          id="print-hatch"
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(26)"
        >
          <path d="M0 0v4" stroke="var(--color-art-ink)" strokeWidth="0.85" />
        </pattern>
        <pattern
          id="amp-cloth"
          width="9"
          height="7"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 2h4m2 3h3"
            stroke="var(--color-art-paper)"
            strokeWidth="1"
          />
        </pattern>
        <clipPath id="guitar-wood">
          <path d={BODY} />
        </clipPath>
        <filter id="press-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".85"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
      <rect width="640" height="420" fill="var(--color-art-accent)" />
      <circle cx="377" cy="188" r="168" fill="var(--color-art-paper)" />
      <circle
        cx="377"
        cy="188"
        r="168"
        fill="url(#print-hatch)"
        opacity=".23"
      />
      <g transform="translate(173 356) rotate(-7)" fill="var(--color-art-ink)">
        <rect x="-225" y="-5" width="350" height="155" rx="9" />
        <rect
          x="-213"
          y="7"
          width="326"
          height="143"
          rx="4"
          fill="url(#amp-cloth)"
          stroke="var(--color-art-paper)"
        />
      </g>
      <g
        transform="translate(514 -42) rotate(43) scale(1.26)"
        stroke="var(--color-art-ink)"
        strokeLinejoin="round"
      >
        <path
          d={BODY}
          transform="translate(4 5)"
          fill="var(--color-art-ink)"
          strokeWidth="8"
        />
        <path d={BODY} fill="var(--color-art-paper)" strokeWidth="5" />
        <g clipPath="url(#guitar-wood)" fill="none">
          {Array.from({ length: 68 }, (_, i) => {
            const x = i * 5 - 162;
            return (
              <path
                key={i}
                d={`M${x} 147 C${x - 8} 216 ${x + 9} 238 ${x + 1} 289 S${x + 16} 400 ${x - 4} 463`}
                strokeWidth={i % 4 === 0 ? 1.35 : 0.65}
                opacity={i % 3 === 0 ? 0.59 : 0.32}
              />
            );
          })}
        </g>
        <path
          d={BODY}
          transform="translate(0 9) scale(.951 .966)"
          fill="none"
          strokeWidth="1.65"
        />
        <path d={SOUND_HOLE} fill="var(--color-art-ink)" />
        <path
          d={SOUND_HOLE}
          transform="translate(1 -5) scale(-1 1)"
          fill="var(--color-art-ink)"
        />
        <path
          d="M24 217 C41 232 57 235 69 238 C59 254 66 265 77 287 C82 297 73 302 59 303 L22 302 Z"
          fill="var(--color-art-ink)"
          strokeWidth="2"
        />
        <path
          d="M30 226 C46 237 57 238 64 240 M72 290 Q78 300 63 299 H29"
          fill="none"
          stroke="var(--color-art-paper)"
          strokeWidth=".9"
        />
        <path
          d="M-13 -5 H13 L22 229 Q0 235 -22 229 Z"
          fill="var(--color-art-paper)"
          strokeWidth="3"
        />
        <path d="M-11 -5 H11 L19 226 H-19 Z" fill="var(--color-art-ink)" />
        {FRETS.map((y, i) => {
          const width = 12 + y * 0.034;
          const inlayY = (y + (FRETS[i - 1] ?? 0)) / 2;
          return (
            <g key={y}>
              <path
                d={`M${-width} ${y}h${2 * width}`}
                stroke="var(--color-art-paper)"
                strokeWidth="2.1"
              />
              {[2, 4, 6, 8, 14, 16, 18, 20].includes(i) && (
                <circle
                  cx="0"
                  cy={inlayY}
                  r="2.65"
                  fill="var(--color-art-paper)"
                  stroke="none"
                />
              )}
              {i === 11 &&
                [-6, 6].map((x) => (
                  <circle
                    key={x}
                    cx={x}
                    cy={inlayY}
                    r="2.65"
                    fill="var(--color-art-paper)"
                    stroke="none"
                  />
                ))}
            </g>
          );
        })}
        {[243, 288].map((y) => (
          <g key={y}>
            <rect
              x="-29"
              y={y - 10}
              width="58"
              height="25"
              rx="2"
              fill="var(--color-art-ink)"
            />
            <rect
              x="-24"
              y={y - 7}
              width="48"
              height="18"
              rx="2"
              fill="var(--color-art-paper)"
              strokeWidth="2"
            />
            <path d={`M-23 ${y + 4}h46`} strokeWidth="1" />
            {STRING_OFFSETS.map((x) => (
              <circle
                key={x}
                cx={x * 1.45}
                cy={y - 2}
                r="1.5"
                fill="var(--color-art-ink)"
              />
            ))}
          </g>
        ))}
        <path
          d="M-28 326 L27 322 L29 328 L-27 333 Z"
          fill="var(--color-art-ink)"
        />
        <rect
          x="-26"
          y="353"
          width="52"
          height="10"
          rx="4"
          fill="var(--color-art-paper)"
          strokeWidth="2.7"
        />
        {KNOBS.map(([x, y]) => (
          <g key={x}>
            <circle cx={x} cy={y} r="6.5" fill="var(--color-art-ink)" />
            <circle
              cx={x - 0.4}
              cy={y - 0.9}
              r="3.6"
              fill="none"
              stroke="var(--color-art-paper)"
              strokeWidth=".8"
            />
            <path d={`M${x} ${y}l-1 -2.5`} stroke="var(--color-art-paper)" />
          </g>
        ))}
        {STRING_OFFSETS.map((x, i) => (
          <path
            key={x}
            d={`M${x} -6 L${x * 1.54} 357`}
            fill="none"
            stroke="var(--color-art-paper)"
            strokeWidth={1.16 - i * 0.075}
          />
        ))}
        {STRING_OFFSETS.map((x, i) => (
          <path
            key={x}
            d={`M${x + 0.65} -6 L${x * 1.54 + 0.65} 357`}
            fill="none"
            strokeWidth={0.58 - i * 0.046}
          />
        ))}
      </g>
      <g
        fill="none"
        stroke="var(--color-art-paper)"
        strokeWidth="1.2"
        opacity=".8"
      >
        <path d="M17 31V17h14m578 0h14v14m0 358v14h-14M31 403H17v-14" />
      </g>
      <rect
        className={styles.grain}
        width="640"
        height="420"
        filter="url(#press-grain)"
        opacity=".12"
      />
    </svg>
  );
}
