/**
 * Shown when everyone is marked as making their bid, which can't happen
 */
export default function ImpossibleResultsNote() {
  return (
    <p
      role="status"
      data-testid="results-impossible"
      className="rounded-xl border-2 border-orange-600 bg-orange-50 p-4 text-base font-bold text-orange-900"
    >
      Someone must have missed: the bids don't add up to the tricks played.
      Fix a result or a bid to continue.
    </p>
  );
}
