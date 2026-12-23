import { useContext } from "react";
import type { ReactNode } from "react";
import { TvControlsContext } from "./tvControlsContext";

/**
 * Full-screen frame shared by every TV scene: felt background and a top bar
 */
export default function TvLayout({
  title,
  status,
  children,
}: {
  title: ReactNode;
  status?: ReactNode;
  children: ReactNode;
}) {
  const controls = useContext(TvControlsContext);

  return (
    <div className="fixed inset-0 overflow-hidden bg-tv-felt text-tv-ink font-bold flex flex-col gap-[2.2vh] px-[2.4vw] py-[3vh] select-none">
      <span
        aria-hidden="true"
        className="absolute -right-[6vw] -bottom-[32vh] text-[120vh] leading-none text-tv-deep opacity-45 pointer-events-none"
      >
        ♠
      </span>
      <div className="relative flex justify-between items-baseline gap-[2vw] text-[5.4vh] leading-[1.15] whitespace-nowrap">
        <h1 className="min-w-0 truncate text-tv-soft">{title}</h1>
        {controls}
        <div className="flex-none">{status}</div>
      </div>
      <div className="relative flex-1 min-h-0 flex gap-[2.4vw]">{children}</div>
    </div>
  );
}
