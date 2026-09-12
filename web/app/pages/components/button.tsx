import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

const variants = {
  primary:
    "bg-forest text-cream-soft hover:bg-forest-deep disabled:bg-muted disabled:text-cream-soft",
  secondary:
    "border border-forest bg-transparent text-forest hover:bg-forest hover:text-cream-soft",
  accent: "bg-terracotta text-cream-soft hover:brightness-95",
  ghost: "text-forest hover:bg-cream-muted",
} as const;

const sizes = {
  sm: "px-3 py-2 text-xs tracking-[0.12em]",
  md: "px-5 py-3 text-sm tracking-[0.08em]",
  lg: "px-7 py-4 text-sm tracking-[0.12em]",
} as const;

type ButtonVariant = keyof typeof variants;
type ButtonSize = keyof typeof sizes;

type Common = {
  children: ReactNode;
  className?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
};

type ButtonAsButton = Common &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & {
    href?: undefined;
  };

type ButtonAsLink = Common & {
  href: string;
  type?: never;
  disabled?: boolean;
};

export type ButtonProps = ButtonAsButton | ButtonAsLink;

function classes(variant: ButtonVariant, size: ButtonSize, className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded font-medium uppercase transition-colors",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest",
    variants[variant],
    sizes[size],
    className,
  );
}

export function Button(props: ButtonProps) {
  const { children, className, variant = "primary", size = "md" } = props;
  const classNames = classes(variant, size, className);

  if ("href" in props && props.href) {
    return (
      <Link
        href={props.href}
        className={cn(classNames, props.disabled && "pointer-events-none opacity-50")}
        aria-disabled={props.disabled || undefined}
      >
        {children}
      </Link>
    );
  }

  const {
    href: _href,
    variant: _variant,
    size: _size,
    className: _className,
    children: _children,
    ...buttonProps
  } = props;
  void _href;
  void _variant;
  void _size;
  void _className;
  void _children;
  return (
    <button {...buttonProps} className={classNames}>
      {children}
    </button>
  );
}

type IconButtonProps = {
  label: string;
  children: ReactNode;
  className?: string;
  href?: string;
  type?: "button" | "submit";
};

export function IconButton({ label, children, className, href, type = "button" }: IconButtonProps) {
  const classNames = cn(
    "inline-flex size-10 items-center justify-center rounded text-forest transition-colors hover:bg-cream-muted",
    className,
  );
  if (href) {
    return (
      <Link href={href} aria-label={label} className={classNames}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} aria-label={label} className={classNames}>
      {children}
    </button>
  );
}
