import { guitarVoicing } from "@/core/instruments/guitar";
import styles from "./Reader.module.css";

const STRING_NAMES = ["low E", "A", "D", "G", "B", "high E"] as const;

export function describeVoicing(strings: readonly number[]) {
  return strings
    .map((fret, index) => {
      const position = fret < 0 ? "mute" : fret === 0 ? "open" : `fret ${fret}`;
      return `${STRING_NAMES[index]} ${position}`;
    })
    .join(", ");
}

export function GuitarDiagram({
  chord,
  strings = guitarVoicing(chord),
}: {
  chord: string;
  strings?: readonly number[];
}) {
  const pressed = strings.filter((fret) => fret > 0);
  const highest = Math.max(...pressed, 1);
  const first = highest > 4 ? Math.min(...pressed) : 1;
  const rows = Math.max(4, highest - first + 1);
  const top = 18,
    spacing = 13,
    left = 23,
    right = left + 5 * spacing;
  const bottom = top + rows * spacing;

  return (
    <svg
      viewBox={`0 0 106 ${bottom + 7}`}
      aria-hidden="true"
      focusable="false"
      className={styles.diagram}
    >
      {Array.from({ length: rows + 1 }, (_, row) => (
        <line
          key={row}
          x1={left}
          x2={right}
          y1={top + row * spacing}
          y2={top + row * spacing}
          stroke="currentColor"
          strokeWidth={row === 0 && first === 1 ? 3.5 : 1}
        />
      ))}
      {first > 1 && (
        <text
          x={left - 5}
          y={top + spacing * 0.74}
          textAnchor="end"
          fontSize="9"
          fill="currentColor"
        >
          {first}
        </text>
      )}
      {strings.map((fret, string) => {
        const x = left + string * spacing;
        return (
          <g key={string}>
            <line x1={x} x2={x} y1={top} y2={bottom} stroke="currentColor" />
            {fret === 0 && (
              <circle
                cx={x}
                cy={7}
                r="2.7"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
              />
            )}
            {fret < 0 && (
              <path
                d={`M${x - 2.8} 4l5.6 5.6m0 -5.6l-5.6 5.6`}
                stroke="currentColor"
                strokeWidth="1.3"
              />
            )}
            {fret > 0 && (
              <circle
                cx={x}
                cy={top + (fret - first + 0.5) * spacing}
                r="4.45"
                fill="var(--color-brand)"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
