"use client";

import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/app/pages/components/button";

export function QrPreview({ value, title }: { value: string; title: string }) {
  return (
    <div className="space-y-4 print:space-y-2">
      <div className="flex justify-center rounded-3xl border border-border-warm bg-cream-soft p-8 print:border-0 print:p-0">
        <QRCodeSVG value={value} size={240} marginSize={2} title={title} />
      </div>
      <p className="break-all text-center text-xs text-muted print:text-ink">{value}</p>
      <div className="flex justify-center gap-3 print:hidden">
        <Button type="button" onClick={() => window.print()}>
          Print
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => void navigator.clipboard.writeText(value)}
        >
          Copy link
        </Button>
      </div>
    </div>
  );
}
