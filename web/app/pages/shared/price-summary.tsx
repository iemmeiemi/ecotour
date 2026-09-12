import type { PriceLine } from "@/lib/types";
import { formatVnd } from "@/lib/mock-data";
import { Divider } from "@/app/pages/components/divider";

export function DiscountRow({ label, amountVnd }: { label: string; amountVnd: number }) {
  return (
    <div className="flex items-center justify-between text-sm text-forest">
      <span>{label}</span>
      <span>{formatVnd(amountVnd)}</span>
    </div>
  );
}

export function PriceSummary({ lines }: { lines: PriceLine[] }) {
  const items = lines.filter((line) => line.kind !== "total");
  const total = lines.find((line) => line.kind === "total");
  return (
    <div className="space-y-3">
      <p className="text-xs uppercase tracking-[0.16em] text-muted">Price</p>
      {items.map((line) =>
        line.kind === "discount" ? (
          <DiscountRow key={line.label} label={line.label} amountVnd={line.amountVnd} />
        ) : (
          <div key={line.label} className="flex items-center justify-between text-sm text-ink">
            <span>{line.label}</span>
            <span>{formatVnd(line.amountVnd)}</span>
          </div>
        ),
      )}
      {total ? (
        <>
          <Divider />
          <div className="flex items-center justify-between font-medium text-ink">
            <span>Total</span>
            <span>{formatVnd(total.amountVnd)}</span>
          </div>
        </>
      ) : null}
      <p className="text-xs leading-relaxed text-muted">
        Amounts shown are the traveler booking price. This screen does not show host or community revenue
        splits.
      </p>
    </div>
  );
}
