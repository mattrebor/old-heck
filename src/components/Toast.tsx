/**
 * Message about a problem at the top of the screen, above any open dialog.
 * Leave out onClose when it goes away by itself.
 */
export default function Toast({
  message,
  testId,
  onClose,
}: {
  message: string;
  testId: string;
  onClose?: () => void;
}) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[60] flex justify-center px-3">
      <div
        role="alert"
        data-testid={testId}
        className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-xl border-2 border-orange-600 bg-orange-50 px-4 py-2 text-base font-bold text-orange-900 shadow-2xl"
      >
        <span className="min-w-0 flex-1 py-1">{message}</span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] flex-none px-2 underline"
          >
            Close
          </button>
        )}
      </div>
    </div>
  );
}
