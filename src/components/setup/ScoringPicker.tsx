import { useState } from "react";
import type { Scoring } from "../../types";
import { describeScoring } from "../../scoring";

const MADE_OPTIONS: { value: Scoring["made"]; label: string }[] = [
  { value: "squared", label: "10 + bid × bid" },
  { value: "plain", label: "10 + bid" },
];

const MISSED_OPTIONS: { value: Scoring["missed"]; label: string }[] = [
  { value: "same", label: "Lose the same points" },
  { value: "without-ten", label: "Lose them, but not the 10" },
  { value: "zero", label: "Score 0" },
];

function OptionGroup<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="mt-4">
      <legend className="mb-1 text-base font-bold text-gray-800">{legend}</legend>
      {options.map((option) => (
        <label
          key={option.value}
          className="flex min-h-[44px] cursor-pointer items-center gap-3 text-base text-gray-800"
        >
          <input
            type="radio"
            name={name}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            data-testid={`${name}-${option.value}`}
            className="h-5 w-5 flex-none accent-felt-600"
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}

/**
 * Choose how made and missed bids score. The choices stay folded away, since
 * most games use the same rules every time.
 */
export default function ScoringPicker({
  scoring,
  onChange,
}: {
  scoring: Scoring;
  onChange: (scoring: Scoring) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="rounded-xl border-2 border-felt-500 bg-white p-4">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <span className="block text-base font-bold text-gray-800">Scoring</span>
          <span data-testid="setup-scoring-example" className="block text-base text-gray-700">
            Bid 3, made or missed:{" "}
            <strong className="whitespace-nowrap">{describeScoring(3, scoring)}</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          data-testid="setup-scoring-toggle"
          className="min-h-[44px] flex-none px-2 text-base font-bold text-bid-700"
        >
          {isOpen ? "Done" : "Change"}
        </button>
      </div>
      {isOpen && (
        <>
          <OptionGroup
            legend="Made it"
            name="setup-scoring-made"
            options={MADE_OPTIONS}
            value={scoring.made}
            onChange={(made) => onChange({ ...scoring, made })}
          />
          <OptionGroup
            legend="Missed it"
            name="setup-scoring-missed"
            options={MISSED_OPTIONS}
            value={scoring.missed}
            onChange={(missed) => onChange({ ...scoring, missed })}
          />
          <p className="mt-3 text-base text-gray-700">Blind bids count double.</p>
        </>
      )}
    </div>
  );
}
