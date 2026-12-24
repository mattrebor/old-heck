import { useContext } from "react";
import FitText from "./FitText";
import { TvShellContext } from "./tvShellContext";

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
  const { isCompact, showScores } = useContext(TvShellContext);
  const isRoomy = isCompact && !showScores;

  return (
    <div className="relative flex-1 min-h-0 flex flex-col justify-center overflow-hidden rounded-[2.4vmin] bg-tv-deep px-[3vw] py-[2vmin]">
      <div className="absolute inset-0 rounded-[inherit] border-[1vmin] border-tv-gold animate-tv-glow motion-reduce:animate-none" />
      <span
        className={`leading-tight text-tv-soft ${
          isCompact ? "text-[7vmin]" : "text-[5vmin]"
        }`}
      >{label}</span>
      <div
        key={text}
        data-testid="tv-hero"
        className="animate-tv-slide motion-reduce:animate-none"
      >
        <FitText text={text} className={`text-tv-gold ${
            isRoomy ? "text-[34vmin] portrait:text-[27vmin]" : "text-[23vmin]"
          }`} />
      </div>
    </div>
  );
}
