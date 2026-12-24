/**
 * Bar at the bottom of the screen with what can be done to the selected player.
 * Kept out of the list so that no row moves under the user's finger.
 */
export default function SeatActions({
  name,
  isStarter,
  onStarter,
  onRename,
  onRemove,
  onClose,
}: {
  name: string;
  isStarter: boolean;
  onStarter: () => void;
  onRename: () => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const buttonClass =
    "min-h-[48px] flex-1 rounded-xl px-2 text-base font-bold disabled:opacity-40";

  return (
    <div
      data-testid="setup-seat-actions"
      className="fixed inset-x-0 bottom-0 z-[60] border-t-4 border-bid-500 bg-white px-4 pt-3 shadow-2xl"
      style={{ paddingBottom: "calc(12px + env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto max-w-xl">
        <div className="mb-2 flex items-center gap-2">
          <p className="min-w-0 flex-1 text-base text-gray-700">
            <span className="font-bold text-gray-900 [overflow-wrap:anywhere]">{name}</span>: tap
            someone else to swap seats
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="h-11 w-11 flex-none text-2xl text-gray-500"
          >
            ×
          </button>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onStarter}
            disabled={isStarter}
            data-testid="setup-action-starter"
            className={`${buttonClass} bg-gold-500 text-gray-900`}
          >
            Starts first
          </button>
          <button
            type="button"
            onClick={onRename}
            data-testid="setup-action-rename"
            className={`${buttonClass} bg-gray-200 text-gray-800`}
          >
            Rename
          </button>
          <button
            type="button"
            onClick={onRemove}
            data-testid="setup-action-remove"
            className={`${buttonClass} bg-red-600 text-white`}
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}
