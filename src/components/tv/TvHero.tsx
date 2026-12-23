import FitText from "./FitText";

/**
 * The biggest thing on screen, with a soft pulsing border
 */
export default function TvHero({
  label,
  text,
}: {
  label: string;
  text: string;
}) {
  return (
    <div className="relative flex-1 min-h-0 flex flex-col justify-center overflow-hidden rounded-[2.4vh] bg-tv-deep px-[3vw] py-[2vh]">
      <div className="absolute inset-0 rounded-[inherit] border-[1vh] border-tv-gold animate-tv-glow motion-reduce:animate-none" />
      <span className="text-[5vh] leading-tight text-tv-soft">{label}</span>
      <div
        key={text}
        data-testid="tv-hero"
        className="animate-tv-slide motion-reduce:animate-none"
      >
        <FitText text={text} className="text-[23vh] text-tv-gold" />
      </div>
    </div>
  );
}
