import { useTvCode } from "../../hooks/useTvCode";
import TvLayout from "./TvLayout";
import TvMessage from "./TvMessage";

/**
 * Waits for a phone to send a game to this TV
 */
export default function TvCodeScene() {
  const { code, hasFailed } = useTvCode();

  if (hasFailed) {
    return <TvMessage message="Couldn't get a code. Reload this page to try again." />;
  }
  if (!code) return <TvMessage message="Getting a code..." />;

  return (
    <TvLayout title="Old Heck">
      <div className="m-auto flex flex-col items-center gap-[3vmin] text-center leading-tight">
        <p className="text-[6vmin] text-tv-soft">TV code</p>
        <p
          data-testid="tv-code"
          className="rounded-[2.4vmin] bg-tv-gold px-[5vmin] text-[26vmin] leading-[1.18] tracking-[0.08em] text-tv-on-gold"
        >
          {code}
        </p>
        <p className="text-[6vmin]">
          <span className="block">In the game on your phone, open</span>
          <span className="block">Menu → Share and enter this code</span>
        </p>
      </div>
    </TvLayout>
  );
}
