export default function YearPicker({
  years,
  selected,
  onSelect,
}: {
  years: number[];
  /** Undefined is all time */
  selected: number | undefined;
  onSelect: (year: number | undefined) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="Year">
      {[undefined, ...years].map((year) => (
        <button
          key={year ?? "all"}
          onClick={() => onSelect(year)}
          aria-pressed={year === selected}
          data-testid={`leaderboard-year-${year ?? "all"}`}
          className={`px-4 py-3 rounded-xl font-bold transition-all ${
            year === selected
              ? "bg-felt-500 text-white shadow-card"
              : "bg-white text-gray-700 border-2 border-gray-200 hover:border-felt-400"
          }`}
        >
          {year ?? "All time"}
        </button>
      ))}
    </div>
  );
}
