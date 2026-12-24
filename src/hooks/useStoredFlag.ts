import { useCallback, useState } from "react";

function readFlag(key: string): boolean {
  try {
    return localStorage.getItem(key) === "true";
  } catch {
    return false; // Storage can be blocked by browser settings
  }
}

/**
 * On/off setting remembered on this device. Starts off.
 */
export function useStoredFlag(key: string): [boolean, () => void] {
  const [isOn, setIsOn] = useState(() => readFlag(key));

  const toggle = useCallback(() => {
    const next = !isOn;
    setIsOn(next);
    try {
      localStorage.setItem(key, String(next));
    } catch (error) {
      console.error("Could not save setting:", error);
    }
  }, [isOn, key]);

  return [isOn, toggle];
}
