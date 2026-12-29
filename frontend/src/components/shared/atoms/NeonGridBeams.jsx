/**
 * [Atomic Design: ATOM — Shared]
 * NeonGridBeams — Layer dekoratif garis cahaya neon (#38BDF8) berbasis Pure CSS
 * yang meluncur mengikuti garis grid blueprint (`bg-[size:32px_32px]` di `body`)
 * menggunakan animasi GPU (`transform` & `opacity`).
 */
const HORIZONTAL_BEAMS = [
  { row: 2, duration: "6s", delay: "-1s", reverse: false },
  { row: 6, duration: "8.5s", delay: "-4s", reverse: true },
  { row: 10, duration: "7s", delay: "-2.5s", reverse: false },
  { row: 15, duration: "9.5s", delay: "-6s", reverse: true },
  { row: 19, duration: "6.5s", delay: "-3s", reverse: false },
  { row: 24, duration: "11s", delay: "-8s", reverse: true },
];

const VERTICAL_BEAMS = [
  { col: 4, duration: "7.5s", delay: "-1.5s" },
  { col: 11, duration: "9s", delay: "-5s" },
  { col: 20, duration: "8s", delay: "-3s" },
  { col: 30, duration: "10.5s", delay: "-6.5s" },
  { col: 42, duration: "8.5s", delay: "-2s" },
];

export default function NeonGridBeams({ gridSize = 32 }) {
  return (
    <div
      aria-hidden="true"
      className="neon-edge-fade pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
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
          className="neon-beam-y"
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
