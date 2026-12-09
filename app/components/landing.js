export function getYear(item) {
  const date = item.release_date || item.first_air_date || "";
  return date.slice(0, 4);
}

export function BulbRow({ count = 24 }) {
  const bulbs = [];
  for (let i = 0; i < count; i++) {
    bulbs.push(i);
  }
  return (
    <div className="flex w-full justify-between" aria-hidden="true">
      {bulbs.map((i) => (
        <span
          key={i}
          className={
            i % 2 === 0
              ? "size-[9px] rounded-full bg-bulb shadow-[0_0_8px_2px_rgba(255,214,120,0.75)] animate-twinkle"
              : "size-[9px] rounded-full bg-bulb shadow-[0_0_8px_2px_rgba(255,214,120,0.75)] animate-twinkle [animation-delay:1.2s]"
          }
        />
      ))}
    </div>
  );
}

export function Sprockets({ count = 16 }) {
  const holes = [];
  for (let i = 0; i < count; i++) {
    holes.push(i);
  }
  return (
    <div className="flex justify-between py-2.5" aria-hidden="true">
      {holes.map((i) => (
        <span key={i} className="h-[11px] w-4 rounded-[3px] bg-velvet" />
      ))}
    </div>
  );
}