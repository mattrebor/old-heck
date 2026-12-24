import { useContext } from "react";
import type { ReactNode } from "react";
import { TvShellContext } from "./tvShellContext";

/**
 * Full-screen frame shared by every TV scene: felt background and a top bar.
 * Sizes use vmin, which is the height on a TV and the width in portrait.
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
  const { controls, hasExitButton } = useContext(TvShellContext);

  return (
    <div className="fixed inset-0 overflow-hidden bg-tv-felt text-tv-ink font-bold flex flex-col gap-[2.2vmin] px-[2.4vw] py-[3vmin] select-none">
      <span
        aria-hidden="true"
        className="absolute -right-[6vw] -bottom-[32vmin] text-[120vmin] leading-none text-tv-deep opacity-45 pointer-events-none"
      >
        ♠
      </span>
      <div className={`relative flex portrait:flex-wrap justify-between items-baseline gap-[2vw] text-[min(5.4vmin,3.5vw)] portrait:text-[5.4vmin] leading-[1.15] whitespace-nowrap ${
          hasExitButton ? "pl-[80px]" : ""
        }`}>
        <h1 className="min-w-0 truncate text-tv-soft">{title}</h1>
        {controls}
        <div className="flex-none">{status}</div>
      </div>
      <div className="relative flex-1 min-h-0 flex portrait:flex-col gap-[2.4vw]">{children}</div>
    </div>
  );
}
