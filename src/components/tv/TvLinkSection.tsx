import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import TvSendForm from "./TvSendForm";

const LINK_COPIED_TIMEOUT_MS = 2000;

export default function TvLinkSection({ gameId }: { gameId: string }) {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const tvLink = `${window.location.origin}/game/${gameId}/tv`;

  async function handleCopyLink() {
    await navigator.clipboard.writeText(tvLink);
    setCopied(true);
    setTimeout(() => setCopied(false), LINK_COPIED_TIMEOUT_MS);
  }

  return (
    <div className="border-t-2 border-gray-200 pt-6 space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-2xl">📺</span>
        <h3 className="text-lg font-bold text-felt-600">TV View</h3>
      </div>
      <p className="text-sm text-gray-700">
        Big-screen scoreboard for a TV, a laptop connected to one, or an iPad
        that everyone can see.
      </p>
      {/* Choosing what a TV shows needs an account */}
      {user && <TvSendForm gameId={gameId} />}
      {user && (
        <p className="text-sm text-gray-700">Or open it without a code:</p>
      )}
      <div className="flex flex-wrap gap-2">
        <a
          href={tvLink}
          target="_blank"
          rel="noreferrer"
          data-testid="share-open-tv-link"
          className="px-4 py-2 rounded-lg font-semibold bg-felt-600 hover:bg-felt-500 text-white transition-all"
        >
          Open TV View
        </a>
        <button
          onClick={handleCopyLink}
          className={`px-4 py-2 rounded-lg font-semibold transition-all ${
            copied
              ? "bg-green-500 hover:bg-green-600 text-white"
              : "bg-gray-200 hover:bg-gray-300 text-gray-800"
          }`}
        >
          {copied ? "✓ Copied!" : "📋 Copy TV Link"}
        </button>
      </div>
    </div>
  );
}
