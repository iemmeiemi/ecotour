"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  ChevronDown,
  CreditCard,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  Wallet,
} from "lucide-react";
import type { Experience, Host } from "@/lib/types";
import { formatVnd } from "@/lib/mock-data";
import { Input, Select } from "@/app/pages/components/form-controls";
import { Media } from "@/app/pages/components/media";
import { cn } from "@/lib/cn";
import { CheckoutNarrative } from "@/app/pages/booking/checkout-narrative";

export function GuestSelector({
  max,
  value,
  onChange,
}: {
  max: number;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-muted">Number of Guests</p>
      <div className="flex items-center justify-between rounded border border-border-warm bg-cream-muted p-2">
        <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded text-forest hover:bg-border-warm"
          onClick={() => onChange(Math.max(1, value - 1))}
          aria-label="Fewer guests"
        >
          <Minus size={18} />
        </button>
        <span className="font-serif text-3xl text-ink">{value}</span>
        <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded text-forest hover:bg-border-warm"
          onClick={() => onChange(Math.min(max, value + 1))}
          aria-label="More guests"
        >
          <Plus size={18} />
        </button>
      </div>
    </div>
  );
}

function TravelerInformationForm() {
  return (
    <section>
      <h2 className="mb-8 font-serif text-3xl font-semibold text-forest md:text-4xl">Traveler Information</h2>
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input label="First Name" name="firstName" required autoComplete="given-name" placeholder="e.g. Jane" />
          <Input label="Last Name" name="lastName" required autoComplete="family-name" placeholder="e.g. Doe" />
        </div>
        <Input
          label="Email Address"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="For booking confirmation"
        />
        <Input
          label="Identity Number (ID/Passport)"
          name="identityNumber"
          autoComplete="off"
          placeholder="Enter ID or Passport number"
        />
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted">Phone Number</p>
          <div className="mt-1.5 flex gap-2">
            <label className="relative shrink-0">
              <span className="sr-only">Country code</span>
              <select
                name="phoneCountry"
                defaultValue="+84"
                className="appearance-none rounded-l border border-r-0 border-border-warm bg-cream-muted py-2.5 pl-3.5 pr-8 text-sm text-ink"
              >
                <option value="+84">🇻🇳 +84</option>
                <option value="+1">🇺🇸 +1</option>
                <option value="+44">🇬🇧 +44</option>
                <option value="+61">🇦🇺 +61</option>
                <option value="+81">🇯🇵 +81</option>
              </select>
              <ChevronDown size={16} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-muted" />
            </label>
            <input
              name="phone"
              type="tel"
              autoComplete="tel-national"
              placeholder="Phone number"
              className="min-w-0 flex-1 rounded-r border border-border-warm bg-cream-muted px-3.5 py-2.5 text-sm text-ink"
            />
            <button
              type="button"
              className="rounded border border-border-warm bg-border-warm px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-forest"
            >
              Verify
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function PaymentDetails() {
  return (
    <section>
      <h2 className="mb-8 font-serif text-3xl font-semibold text-forest md:text-4xl">Payment Details</h2>
      <div className="rounded border border-border-warm bg-cream-muted p-8">
        <div className="mb-8 border-b border-border-warm pb-8">
          <div className="mb-4 flex items-center gap-4 text-muted">
            <Wallet size={20} />
            <span className="text-base">Express Checkout</span>
          </div>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
            {["Google Pay", "Apple Pay", "ZaloPay"].map((label) => (
              <button
                key={label}
                type="button"
                className="rounded border border-border-warm bg-cream-soft py-2 px-4 text-sm font-medium text-forest transition-colors hover:bg-border-warm/80"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="mb-4 flex items-center gap-4 text-muted">
          <CreditCard size={20} />
          <span className="text-base">Secure credit card payment</span>
        </div>
        <div className="space-y-4">
          <Input label="Card Number" name="cardNumber" placeholder="0000 0000 0000 0000" autoComplete="cc-number" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Expiration" name="expiration" placeholder="MM/YY" autoComplete="cc-exp" />
            <Input label="CVC" name="cvc" placeholder="123" autoComplete="cc-csc" />
          </div>
        </div>
      </div>
    </section>
  );
}

function TravelerFeedback({ experience }: { experience: Experience }) {
  const summary = experience.reviewSummary;
  if (!summary) return null;

  return (
    <section className="mt-8 border-t border-border-warm pt-8">
      <h3 className="mb-4 font-serif text-3xl text-forest">Traveler Feedback</h3>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <span className="font-serif text-3xl font-semibold text-ink">{summary.rating}/5</span>
        <div className="flex text-terracotta">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} size={20} fill="currentColor" />
          ))}
        </div>
        <span className="ml-1 text-sm text-muted">Based on {summary.count} reviews</span>
      </div>
      <div className="space-y-6">
        {summary.items.map((review) => (
          <div key={review.name} className="flex gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-border-warm text-sm font-medium text-forest">
              {review.initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-ink">{review.name}</p>
                <p className="text-xs text-muted">{review.dateLabel}</p>
              </div>
              <p className="mt-1 text-base italic text-muted">&ldquo;{review.quote}&rdquo;</p>
              {review.imageSrcs?.length ? (
                <div className="mt-4 flex gap-2">
                  {review.imageSrcs.map((src) => (
                    <div key={src} className="relative size-20 overflow-hidden rounded-lg border border-border-warm shadow-sm">
                      <Media src={src} alt="" className="h-full w-full" sizes="80px" />
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-6 block text-center text-sm text-terracotta">View all reviews</p>
    </section>
  );
}

type CheckoutDraft = {
  guests: number;
  date: string;
  time: string;
  supportFee: boolean;
};

const TIME_OPTIONS = [
  { value: "05:30-11:00", label: "05:30 AM - 11:00 AM" },
  { value: "12:00-17:30", label: "12:00 PM - 05:30 PM" },
];

function formatDateLabel(iso: string) {
  const date = new Date(`${iso}T12:00:00`);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function StepOnePanel({
  experience,
  host,
  draft,
  setDraft,
  onContinue,
  backHref,
}: {
  experience: Experience;
  host: Host;
  draft: CheckoutDraft;
  setDraft: (next: CheckoutDraft) => void;
  onContinue: () => void;
  backHref: string;
}) {
  const total = experience.priceVnd * draft.guests;

  return (
    <div className="sticky top-28 flex flex-col gap-6 rounded-lg border border-border-warm bg-white p-6 shadow-sm md:p-8">
      <div className="flex items-end justify-between border-b border-border-warm pb-6">
        <div>
          <span className="text-5xl font-semibold leading-none text-forest">{formatVnd(total)}</span>
          <span className="text-base text-muted"> total</span>
        </div>
        <p className="text-sm text-muted">
          {formatVnd(experience.priceVnd)} / person × {draft.guests}
        </p>
      </div>

      <div className="mt-2 flex flex-col gap-6">
        <GuestSelector
          max={experience.capacity}
          value={draft.guests}
          onChange={(guests) => setDraft({ ...draft, guests })}
        />

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-muted">Select Date</p>
          <div className="relative">
            <input
              type="date"
              value={draft.date}
              onChange={(e) => setDraft({ ...draft, date: e.target.value })}
              className="w-full cursor-pointer rounded border border-border-warm bg-cream-muted py-3 pl-4 pr-12 text-base text-ink"
            />
            <CalendarDays className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-terracotta" size={20} />
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-muted">Select Time</p>
          <div className="relative">
            <select
              value={draft.time}
              onChange={(e) => setDraft({ ...draft, time: e.target.value })}
              className="w-full appearance-none rounded border border-border-warm bg-cream-muted py-3 pl-4 pr-10 text-base text-ink"
            >
              {TIME_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted" size={20} />
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-4">
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex w-full items-center justify-center gap-2 rounded bg-forest py-4 text-xs font-semibold uppercase tracking-[0.08em] text-white transition-colors hover:bg-forest-deep"
          >
            <Lock size={18} /> Confirm Booking
          </button>
          <p className="-mt-1 text-center text-xs text-muted">You won&apos;t be charged yet.</p>
          <Link href={backHref} className="w-full py-2 text-center text-sm text-muted transition-colors hover:text-ink">
            Back to Experience
          </Link>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-3 rounded border border-border-warm bg-cream p-4">
        <ShieldCheck className="mt-0.5 shrink-0 text-terracotta" size={20} />
        <p className="text-sm leading-relaxed text-muted">
          Your booking reserves your place. Mission completion happens after participation.
        </p>
      </div>

      <TravelerFeedback experience={experience} />
      <p className="sr-only">Hosted with {host.name}</p>
    </div>
  );
}

function StepTwoSummary({
  experience,
  host,
  draft,
  setDraft,
  onConfirm,
}: {
  experience: Experience;
  host: Host;
  draft: CheckoutDraft;
  setDraft: (next: CheckoutDraft) => void;
  onConfirm: () => void;
}) {
  const supportFee = experience.communitySupportFeeVnd ?? 125_000;
  const subtotal = experience.priceVnd * draft.guests;
  const total = subtotal + (draft.supportFee ? supportFee : 0);
  const timeLabel = TIME_OPTIONS.find((o) => o.value === draft.time)?.label ?? draft.time;

  return (
    <div className="sticky top-24 flex flex-col gap-8 border border-border-warm bg-white p-8 shadow-sm">
      <div className="flex items-start gap-4 border-b border-border-warm pb-8">
        <div className="relative size-24 shrink-0 overflow-hidden rounded">
          <Media src={experience.imageSrc} alt={experience.name} className="h-full w-full" sizes="96px" />
        </div>
        <div>
          <h3 className="mb-1 font-serif text-3xl text-forest">{experience.name}</h3>
          <p className="mb-2 text-base text-muted">with {host.listingLabel ?? host.name}</p>
          {experience.reviewSummary ? (
            <div className="flex items-center gap-1 text-sm text-terracotta">
              <Star size={16} fill="currentColor" />
              <span>
                {experience.reviewSummary.rating} ({experience.reviewSummary.count} reviews)
              </span>
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-2 border-b border-border-warm pb-8">
        <div className="flex items-center justify-between">
          <span className="text-base text-muted">Date</span>
          <span className="text-sm font-medium text-forest">{formatDateLabel(draft.date)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-base text-muted">Time</span>
          <span className="text-sm font-medium text-forest">
            {timeLabel.split(" - ")[0]} ({experience.durationLabel})
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-base text-muted">Guests</span>
          <span className="text-sm font-medium text-forest">
            {draft.guests} Adult{draft.guests === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2 border-b border-border-warm pb-8">
        <div className="flex items-center justify-between">
          <span className="text-base text-muted">
            {formatVnd(experience.priceVnd)} × {draft.guests} Adult{draft.guests === 1 ? "" : "s"}
          </span>
          <span className="text-base text-ink">{formatVnd(subtotal)}</span>
        </div>
        <div className="flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-base text-muted underline">
            <input
              type="checkbox"
              checked={draft.supportFee}
              onChange={(e) => setDraft({ ...draft, supportFee: e.target.checked })}
              className="size-4 rounded border-border-warm text-forest focus:ring-forest"
            />
            Community Support Fee
          </label>
          <span className="text-base text-ink">{formatVnd(supportFee)}</span>
        </div>
        <div className="mt-4 flex gap-2">
          <input
            name="voucher"
            placeholder="Voucher Code"
            className="min-w-0 flex-1 rounded border border-border-warm bg-cream-soft p-2 text-sm text-ink"
          />
          <button
            type="button"
            className="rounded bg-border-warm px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-forest"
          >
            Apply
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-8">
        <div className="flex items-end justify-between">
          <span className="font-serif text-3xl text-forest">Total (VND)</span>
          <span className={cn("font-serif text-4xl font-semibold text-forest")}>{formatVnd(total)}</span>
        </div>
        <button
          type="submit"
          onClick={onConfirm}
          className="w-full rounded bg-forest py-4 text-center text-xs font-semibold uppercase tracking-[0.08em] text-cream transition-colors hover:bg-forest/90"
        >
          Confirm Booking
        </button>
      </div>
    </div>
  );
}

export function CheckoutFlow({
  experience,
  host,
  mission,
  confirmHref,
  backHref,
}: {
  experience: Experience;
  host: Host;
  mission: Parameters<typeof CheckoutNarrative>[0]["mission"];
  confirmHref: string;
  backHref: string;
}) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [draft, setDraft] = useState<CheckoutDraft>({
    guests: 2,
    date: "2026-10-24",
    time: "05:30-11:00",
    supportFee: true,
  });

  const title = useMemo(
    () => experience.checkoutTitle ?? `${experience.name} with ${host.listingLabel ?? host.name}`,
    [experience, host],
  );

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border-warm pb-6">
        <p className="font-serif text-3xl tracking-tight text-forest">EcoTour Alpha</p>
        {step === 1 ? (
          <Link href={backHref} className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-terracotta">
            ← Return to Experience
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => setStep(1)}
            className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-terracotta"
          >
            ← Back to Experience details
          </button>
        )}
      </div>

      {step === 1 ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-7">
            <CheckoutNarrative experience={experience} host={host} mission={mission} />
          </div>
          <div className="relative mt-12 lg:col-span-5 lg:mt-0">
            <StepOnePanel
              experience={experience}
              host={host}
              draft={draft}
              setDraft={setDraft}
              onContinue={() => setStep(2)}
              backHref={backHref}
            />
          </div>
        </div>
      ) : (
        <form
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          onSubmit={(event) => {
            event.preventDefault();
            router.push(confirmHref);
          }}
        >
          <div className="flex flex-col gap-[120px] lg:col-span-7">
            <TravelerInformationForm />
            <PaymentDetails />
          </div>
          <div className="relative lg:col-span-5">
            <StepTwoSummary
              experience={experience}
              host={host}
              draft={draft}
              setDraft={setDraft}
              onConfirm={() => router.push(confirmHref)}
            />
          </div>
          <p className="sr-only">
            Booking {title} on {draft.date}
          </p>
        </form>
      )}
    </div>
  );
}

export function CheckoutForm(props: {
  experience: Experience;
  host: Host;
  mission: Parameters<typeof CheckoutNarrative>[0]["mission"];
  confirmHref: string;
  backHref: string;
}) {
  return <CheckoutFlow {...props} />;
}

export function DateSelector({ name = "date", defaultValue }: { name?: string; defaultValue?: string }) {
  return (
    <label className="block text-xs font-medium uppercase tracking-[0.12em] text-muted">
      Date
      <input
        name={name}
        type="date"
        defaultValue={defaultValue}
        required
        className="mt-1.5 w-full rounded border border-border-warm bg-cream-soft px-3.5 py-2.5 text-sm text-ink"
      />
    </label>
  );
}

export function TimeSelector({ name = "time", defaultValue = "05:30-11:00" }: { name?: string; defaultValue?: string }) {
  return (
    <Select
      label="Select Time"
      name={name}
      defaultValue={defaultValue}
      options={TIME_OPTIONS}
    />
  );
}

export { TravelerInformationForm };
