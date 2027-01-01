import TvControlButton from "./TvControlButton";

/**
 * Turns the winner fanfare on or off. While the browser still blocks sound it
 * stays visible and asks for a press, because any press allows it.
 */
export default function TvSoundButton({
  isSoundOn,
  needsPress,
  onToggle,
  isVisible,
  isCompact,
}: {
  isSoundOn: boolean;
  needsPress: boolean;
  onToggle: () => void;
  isVisible: boolean;
  isCompact: boolean;
}) {
  const isSilent = needsPress || !isSoundOn;

  return (
    <TvControlButton
      // useFanfare handles the press that allows sound, wherever it is
      onClick={needsPress ? () => {} : onToggle}
      isVisible={isVisible || needsPress}
      isCompact={isCompact}
      isHighlighted={needsPress}
      label={
        needsPress ? "Press for sound" : isSoundOn ? "Turn sound off" : "Turn sound on"
      }
      testId="tv-sound-button"
    >
      <span className="flex items-center gap-[0.3em]">
        <svg
          viewBox="0 0 24 24"
          className="w-[1.25em] h-[1.25em]"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.4}
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="currentColor" strokeLinejoin="round" />
          <path d={isSilent ? "M16 9.5l5 5M21 9.5l-5 5" : "M15.5 9a4.5 4.5 0 0 1 0 6M18.5 6a9 9 0 0 1 0 12"} />
        </svg>
        {/* A tablet is tapped anyway, and has less room */}
        {needsPress && !isCompact && "OK"}
      </span>
    </TvControlButton>
  );
}
