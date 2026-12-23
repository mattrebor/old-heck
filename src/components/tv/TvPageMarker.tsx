export default function TvPageMarker({
  index,
  count,
}: {
  index: number;
  count: number;
}) {
  if (count <= 1) return null;
  return (
    <span className="ml-[1.5vw] text-tv-gold">
      {index + 1} of {count}
    </span>
  );
}
