import NextImage from "next/image";
import { cn } from "@/lib/cn";

type MediaProps = {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

export function Media({ src, alt, className, sizes, priority }: MediaProps) {
  return (
    <div className={cn("relative overflow-hidden bg-cream-muted", className)}>
      <NextImage
        src={src}
        alt={alt}
        fill
        className="object-cover"
        sizes={sizes ?? "(min-width: 1024px) 33vw, 100vw"}
        priority={priority}
      />
    </div>
  );
}

type AvatarProps = {
  src: string;
  alt: string;
  size?: number;
  className?: string;
};

export function Avatar({ src, alt, size = 56, className }: AvatarProps) {
  return (
    <div
      className={cn("relative overflow-hidden rounded-full bg-cream-muted", className)}
      style={{ width: size, height: size }}
    >
      <NextImage src={src} alt={alt} fill className="object-cover" sizes={`${size}px`} />
    </div>
  );
}
