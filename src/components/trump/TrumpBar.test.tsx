import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import type { Trump } from "../../types";
import TrumpBar from "./TrumpBar";

function renderBar(trump: Trump | undefined, isTrumpPlayed = false, canMarkPlayed = true) {
  const onTrumpChange = vi.fn();
  const onPlayedChange = vi.fn();
  render(
    <TrumpBar
      {...{ trump, isTrumpPlayed, canMarkPlayed, onTrumpChange, onPlayedChange }}
    />
  );
  return { onTrumpChange, onPlayedChange };
}

describe("TrumpBar", () => {
  it("should ask for the suit until one is picked", () => {
    const { onTrumpChange } = renderBar(undefined);
    fireEvent.click(screen.getByTestId("trump-pick-hearts"));
    expect(onTrumpChange).toHaveBeenCalledWith("♥");
    expect(screen.queryByTestId("trump-mark-played")).toBeNull();
  });

  it("should not save again when the same suit is picked", () => {
    const { onTrumpChange } = renderBar("♠");
    fireEvent.click(screen.getByTestId("trump-change"));
    fireEvent.click(screen.getByTestId("trump-pick-spades"));
    expect(onTrumpChange).not.toHaveBeenCalled();
    expect(screen.getByTestId("trump-name").textContent).toBe("Spades");
  });

  it("should mark trump as played, and undo it", () => {
    const { onPlayedChange } = renderBar("♠");
    fireEvent.click(screen.getByTestId("trump-mark-played"));
    expect(onPlayedChange).toHaveBeenLastCalledWith(true);
  });

  it("should undo trump played", () => {
    const { onPlayedChange } = renderBar("♠", true);
    fireEvent.click(screen.getByTestId("trump-undo-played"));
    expect(onPlayedChange).toHaveBeenLastCalledWith(false);
  });

  it("should not offer trump played while bidding or without trump", () => {
    renderBar("♠", false, false);
    renderBar("none");
    expect(screen.queryByTestId("trump-mark-played")).toBeNull();
  });
});
