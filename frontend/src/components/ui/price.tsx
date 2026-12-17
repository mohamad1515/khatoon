import { formatNumber } from "@/lib/format";

export function Price({ value, size = "md" }: { value: number | null; size?: "md" | "lg" }) {
  if (value === null) return <span className="price price--missing">قیمت ثبت نشده</span>;
  return (
    <span className={`price price--${size}`}>
      <b className="num">{formatNumber(value)}</b> <small>تومان</small>
    </span>
  );
}
