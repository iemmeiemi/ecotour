import { BadgeCheck, Hourglass } from "lucide-react";
import { Badge } from "@/app/pages/components/badge";
import { AppIcon, iconSize } from "@/app/pages/components/icons";

type Status = "verified" | "pending" | "unavailable";

const copy: Record<Status, { label: string; text: string }> = {
  verified: { label: "Verified", text: "Participation has been confirmed." },
  pending: {
    label: "Pending",
    text: "Waiting for on-site confirmation. Method is not fixed to GPS, QR, or any single tool.",
  },
  unavailable: { label: "Unavailable", text: "Verification is not open for this step yet." },
};

export function VerificationStatus({
  status,
  detail,
}: {
  status: Status;
  detail?: string;
}) {
  const item = copy[status];
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-border-warm bg-cream-soft p-4">
      <AppIcon
        icon={status === "verified" ? BadgeCheck : Hourglass}
        size={iconSize.lg}
        className="text-forest"
      />
      <div>
        <Badge tone={status === "verified" ? "success" : "cream"}>{item.label}</Badge>
        <p className="mt-2 text-sm text-muted">{detail ?? item.text}</p>
      </div>
    </div>
  );
}
