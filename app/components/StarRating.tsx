export default function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <span
          key={s}
          className={s <= Math.round(rating) ? "text-pink-400" : "text-pink-100"}
          style={{ fontSize: 13 }}
        >
          ★
        </span>
      ))}
    </div>
  );
}
