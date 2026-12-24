import { useContext } from "react";
import type { ReactNode } from "react";
import FitText from "./FitText";
import { TvShellContext } from "./tvShellContext";

/**
 * The biggest thing on screen, with a soft pulsing border
 */
export default function TvHero({
  label,
  text,
  aside,
}: {
  label: string;
  text: string;
  /** Shown across from the label */
  aside?: ReactNode;
}) {
  const { isCompact, showScores } = useContext(TvShellContext);
  const isRoomy = isCompact && !showScores;

  return (
    <div className="relative flex-1 min-h-0 flex flex-col justify-center overflow-hidden rounded-[2.4vmin] bg-tv-deep px-[3vw] py-[2vmin]">
      <div className="absolute inset-0 rounded-[inherit] border-[1vmin] border-tv-gold animate-tv-glow motion-reduce:animate-none" />
      <div
        className={`flex flex-wrap justify-between gap-x-[3vw] leading-tight whitespace-nowrap ${
          isCompact ? "text-[7vmin]" : "text-[5vmin]"
        }`}
      >
        <span className="text-tv-soft">{label}</span>
        {aside}
      </div>
      <div
        key={text}
        data-testid="tv-hero"
        className="animate-tv-slide motion-reduce:animate-none"
      >
        <FitText
          text={text}
          className={`text-tv-gold ${
            isRoomy ? "text-[34vmin] portrait:text-[27vmin]" : "text-[23vmin]"
          }`}
        />
      </div>
    </div>
  );
}
