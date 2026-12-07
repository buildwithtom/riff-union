import { SectionLabel } from "@/components/ui/SectionLabel";
import styles from "./PracticeSheet.module.css";

const BARS = [
  { chord: "Gmaj7", count: "4 beats" },
  { chord: "Em7", count: "4 beats" },
  { chord: "Cadd9", count: "4 beats" },
  { chord: "Dsus4 → D", count: "2 + 2 beats" },
];

export function PracticeSheet() {
  return (
    <section
      id="practice"
      aria-labelledby="practice-title"
      className={styles.section}
    >
      <div className={styles.inner}>
        <div className={styles.headingRow}>
          <SectionLabel>Practice sheet</SectionLabel>
          <span className={styles.original}>Original study</span>
        </div>
        <div className={styles.titleRow}>
          <h2 id="practice-title">After the rain</h2>
          <p className={styles.metadata}>
            G major <span aria-hidden="true">/</span> 4/4{" "}
            <span aria-hidden="true">/</span> 76 BPM
          </p>
        </div>
        <p className={styles.instruction}>
          Let each chord ring for a bar. In the last bar, resolve the suspended
          fourth on beat three.
        </p>
        <ol aria-label="Four-bar chord progression" className={styles.bars}>
          {BARS.map(({ chord, count }, i) => (
            <li key={chord} className={styles.bar}>
              <span className={styles.number}>Bar 0{i + 1}</span>
              <span
                className={styles.chord}
                aria-label={i === 3 ? "Dsus4 to D" : undefined}
              >
                {chord}
              </span>
              <span className={styles.count}>{count}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
