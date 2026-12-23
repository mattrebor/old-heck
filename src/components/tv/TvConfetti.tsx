const COLORS = ["#ffcb47", "#5be39a", "#9ecbff", "#d3b8ff", "#d93a45"];

// Fixed scatter, so re-renders don't move pieces that are already falling
const PIECES = Array.from({ length: 48 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i * 211) % 2600,
  color: COLORS[i % COLORS.length],
}));

export default function TvConfetti({ delayMs }: { delayMs: number }) {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-10 overflow-hidden pointer-events-none motion-reduce:hidden"
    >
      {PIECES.map(({ left, delay, color }, i) => (
        <span
          key={i}
          className="absolute -top-[5vh] w-[1.1vw] h-[3vh] animate-tv-confetti"
          style={{
            left: `${left}%`,
            backgroundColor: color,
            animationDelay: `${delayMs + delay}ms`,
          }}
        />
      ))}
    </div>
  );
}
