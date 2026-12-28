/**
 * Opens the dialog that corrects a round's bids and results
 */
export default function FixRoundButton({
  label,
  testId,
  onClick,
}: {
  label: string;
  testId: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid={testId}
      className="min-h-[44px] whitespace-nowrap rounded-xl border-2 border-bid-600 bg-white px-4 text-base font-bold text-bid-700"
    >
      {label}
    </button>
  );
}
