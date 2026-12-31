import Image from "next/image";
import { cx } from "@/utils/cx";

type LogoProps = { size?: number; className?: string; decorative?: boolean; priority?: boolean };

export function Logo({ size = 32, className, decorative, priority = true }: LogoProps & { mono?: boolean }) {
  return <Image src="/brand/fanoquench-ui.svg" alt={decorative ? "" : "FanoQuench UI"}
    width={size} height={size} className={cx("shrink-0", className)} priority={priority} />;
}

export function ProLogo(props: LogoProps) {
  return <Logo size={36} {...props} />;
}
