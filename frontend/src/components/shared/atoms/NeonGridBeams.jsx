/**
 * [Atomic Design: ATOM - Shared]
 * NeonGridBeams - Pure CSS neon (#38BDF8) beam overlay aligned to the 32px
 * blueprint grid using GPU-accelerated transform and opacity animations.
 * Pass `fixed` on long scrollable pages so beams cover the full viewport
 * seamlessly without clipping at section boundaries.
 */
const HORIZONTAL_BEAMS = [
  { row: 2, duration: "6.5s", delay: "-1.2s", reverse: false },
  { row: 5, duration: "8.5s", delay: "-4.8s", reverse: true },
  { row: 8, duration: "7.2s", delay: "-2.5s", reverse: false },
  { row: 11, duration: "9.5s", delay: "-6.1s", reverse: true },
  { row: 14, duration: "6.8s", delay: "-3.4s", reverse: false },
  { row: 18, duration: "10.2s", delay: "-7.5s", reverse: true },
  { row: 21, duration: "7.6s", delay: "-1.9s", reverse: false },
  { row: 25, duration: "9s", delay: "-5.3s", reverse: true },
  { row: 28, duration: "8.2s", delay: "-4.1s", reverse: false },
  { row: 32, duration: "10.8s", delay: "-8.4s", reverse: true },
];

const VERTICAL_BEAMS = [
  { col: 3, duration: "7.5s", delay: "-1.5s", reverse: false },
  { col: 9, duration: "9.2s", delay: "-5.4s", reverse: true },
  { col: 15, duration: "8s", delay: "-2.8s", reverse: false },
  { col: 22, duration: "10.4s", delay: "-6.7s", reverse: true },
  { col: 29, duration: "7.8s", delay: "-3.6s", reverse: false },
  { col: 36, duration: "9.8s", delay: "-7.2s", reverse: true },
  { col: 43, duration: "8.6s", delay: "-2.1s", reverse: false },
  { col: 50, duration: "11s", delay: "-6s", reverse: true },
  { col: 56, duration: "8.8s", delay: "-4.4s", reverse: false },
];

export default function NeonGridBeams({ gridSize = 32, fixed = false }) {
  return (
    <div
      aria-hidden="true"
      className={`neon-edge-fade pointer-events-none ${
        fixed ? "fixed" : "absolute"
      } inset-0 z-0 overflow-hidden select-none`}
    >
      {HORIZONTAL_BEAMS.map((beam, idx) => (
        <span
          key={`h-${idx}`}
          className={beam.reverse ? "neon-beam-x-rev" : "neon-beam-x"}
          style={{
            top: `${beam.row * gridSize}px`,
            animationDuration: beam.duration,
            animationDelay: beam.delay,
          }}
        />
      ))}

      {VERTICAL_BEAMS.map((beam, idx) => (
        <span
          key={`v-${idx}`}
          className={beam.reverse ? "neon-beam-y-rev" : "neon-beam-y"}
          style={{
            left: `${beam.col * gridSize}px`,
            animationDuration: beam.duration,
            animationDelay: beam.delay,
          }}
        />
      ))}
    </div>
  );
}
