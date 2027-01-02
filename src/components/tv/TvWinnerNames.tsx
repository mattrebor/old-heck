import FitText from "./FitText";

const MAX_ON_ONE_LINE = 2;

/**
 * The winner's name, as big as it fits. Three or more winners wrap instead, so
 * that none of them is hidden.
 */
export default function TvWinnerNames({ names }: { names: string[] }) {
  if (names.length <= MAX_ON_ONE_LINE) {
    return (
      <FitText
        text={names.join(" & ")}
        className="text-[26vmin]"
        // Better to shrink a tie further than to hide one of the winners
        minScale={names.length > 1 ? 0.2 : undefined}
      />
    );
  }

  return (
    <div
      className={`max-w-full flex flex-wrap justify-center gap-x-[1em] leading-[1.18] ${
        names.length <= 4
          ? "text-[13vmin]"
          : names.length <= 8
          ? "text-[9vmin]"
          : names.length <= 16
          ? "text-[6.5vmin]"
          : "text-[4.6vmin]"
      }`}
    >
      {names.map((name) => (
        <span key={name} className="max-w-[min(9em,100%)] truncate">
          {name}
        </span>
      ))}
    </div>
  );
}
