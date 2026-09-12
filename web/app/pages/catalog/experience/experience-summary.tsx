import { Clock, CreditCard, MapPin, Users } from "lucide-react";
import type { Experience, Host, Mission } from "@/lib/types";
import { formatVnd } from "@/lib/mock-data";
import { Avatar } from "@/app/pages/components/media";
import { Badge } from "@/app/pages/components/badge";
import { MetadataRow } from "@/app/pages/shared/metadata-row";

export function ExperienceSummary({ experience }: { experience: Experience }) {
  return (
    <div className="space-y-3">
      <Badge tone="terracotta">Experience</Badge>
      <h2 className="font-serif text-2xl text-ink">{experience.name}</h2>
      <p className="text-sm leading-relaxed text-muted">{experience.summary}</p>
      <MetadataRow
        items={[
          { icon: Clock, label: experience.durationLabel },
          { icon: Users, label: `Up to ${experience.capacity} guests` },
          { icon: CreditCard, label: formatVnd(experience.priceVnd) },
          { icon: MapPin, label: experience.meetingPoint },
        ]}
      />
    </div>
  );
}

export function MissionSummary({ mission }: { mission: Mission }) {
  return (
    <div className="space-y-2">
      <Badge>Mission</Badge>
      <h3 className="font-serif text-xl text-ink">{mission.name}</h3>
      <p className="text-sm leading-relaxed text-muted">{mission.summary}</p>
    </div>
  );
}

export function HostProfile({ host }: { host: Host }) {
  return (
    <div className="flex gap-4">
      <Avatar src={host.avatarSrc} alt={host.name} size={72} />
      <div>
        <p className="text-xs uppercase tracking-[0.16em] text-muted">{host.title}</p>
        <h3 className="font-serif text-2xl text-ink">{host.name}</h3>
        {host.verified ? <Badge className="mt-2">Verified host</Badge> : null}
        <p className="mt-3 text-sm leading-relaxed text-muted">{host.bio}</p>
      </div>
    </div>
  );
}

export function HostSummary({ host }: { host: Host }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar src={host.avatarSrc} alt={host.name} size={48} />
      <div>
        <p className="font-medium text-ink">{host.name}</p>
        <p className="text-xs text-muted">{host.title}</p>
      </div>
    </div>
  );
}
