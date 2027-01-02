import { useState } from "react";
import type { FormEvent } from "react";
import { sendGameToTv, sendGameToTvCode } from "../../tvPairing";
import { getTvAddress } from "../../utils/tvAddress";
import { TV_CODE_LENGTH, normalizeTvCode } from "../../utils/tvCode";
import { getLastTvId, saveLastTvId } from "../../utils/tvDevice";

type SendStatus = "idle" | "sending" | "sent" | "unknown-code" | "failed";

const MESSAGES: Partial<Record<SendStatus, string>> = {
  sent: "✓ Sent to the TV",
  "unknown-code": "No TV is showing that code. Check it and try again.",
  failed: "Couldn't reach the TV. Check your connection and try again.",
};

/**
 * Shows the game on a TV that has the /tv page open
 */
export default function TvSendForm({ gameId }: { gameId: string }) {
  const [lastTvId, setLastTvId] = useState(getLastTvId);
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<SendStatus>("idle");
  const isSending = status === "sending";

  async function handleSendToLastTv() {
    if (!lastTvId) return;
    setStatus("sending");
    try {
      await sendGameToTv(lastTvId, gameId);
      setStatus("sent");
    } catch (error) {
      console.error("Failed to send the game to the TV:", error);
      setStatus("failed");
    }
  }

  async function handleSubmitCode(event: FormEvent) {
    event.preventDefault();
    setStatus("sending");
    try {
      const tvId = await sendGameToTvCode(code, gameId);
      if (!tvId) {
        setStatus("unknown-code");
        return;
      }
      saveLastTvId(tvId);
      setLastTvId(tvId);
      setCode("");
      setStatus("sent");
    } catch (error) {
      console.error("Failed to send the game to the TV:", error);
      setStatus("failed");
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-700">
        Open <strong className="break-all">{getTvAddress(window.location.host)}</strong> on
        the TV and bookmark it.{" "}
        {lastTvId
          ? "If the TV shows a code, enter it here."
          : "Then enter the code it shows."}
      </p>
      {lastTvId && (
        <button
          onClick={handleSendToLastTv}
          disabled={isSending}
          data-testid="share-send-last-tv"
          className="w-full sm:w-auto px-4 py-3 rounded-lg font-semibold bg-felt-600 hover:bg-felt-500 disabled:bg-gray-400 text-white transition-all"
        >
          Show on my last TV
        </button>
      )}
      <form onSubmit={handleSubmitCode} className="flex gap-2">
        <input
          type="text"
          value={code}
          onChange={(e) => {
            setCode(normalizeTvCode(e.target.value));
            setStatus("idle");
          }}
          placeholder="TV code"
          aria-label="TV code"
          data-testid="share-tv-code-input"
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className="w-36 min-w-0 p-3 border-2 border-gray-300 rounded-lg font-mono text-lg uppercase tracking-widest placeholder:normal-case placeholder:tracking-normal"
        />
        <button
          type="submit"
          disabled={isSending || code.length < TV_CODE_LENGTH}
          data-testid="share-send-tv-code"
          className="px-4 py-2 rounded-lg font-semibold bg-felt-600 hover:bg-felt-500 disabled:bg-gray-400 text-white transition-all"
        >
          {isSending ? "Sending..." : "Show on TV"}
        </button>
      </form>
      {MESSAGES[status] && (
        <p
          role="status"
          data-testid="share-tv-status"
          className={`text-sm font-semibold ${
            status === "sent" ? "text-green-700" : "text-red-700"
          }`}
        >
          {MESSAGES[status]}
        </p>
      )}
    </div>
  );
}
