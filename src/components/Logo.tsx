import Image from "next/image";

/**
 * Public marketing site logo. Always renders the brand mark from
 * /public/logo.png, applying a brightness(0) + invert(1) filter so the
 * line-art mark renders crisp white on the dark page background.
 */

type Size = "sm" | "md" | "lg" | "xl";

const PIXELS: Record<Size, number> = {
  sm: 22,
  md: 36,
  lg: 160,
  xl: 280,
};

export function Logo({
  size = "md",
  className,
}: {
  size?: Size;
  className?: string;
}) {
  const px = PIXELS[size];
  return (
    <Image
      src="/logo.png"
      alt="The Innovator Projects"
      width={px}
      height={px}
      priority={size === "lg" || size === "xl"}
      className={className}
      style={{
        width: px,
        height: px,
        objectFit: "contain",
        filter: "brightness(0) invert(1)",
      }}
    />
  );
}
