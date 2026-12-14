import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import s from "./Button.module.css";

type Variant = "light" | "ghost" | "dark" | "ghostDark" | "signal";

type Common = {
  children: ReactNode;
  variant?: Variant;
  size?: "small";
  full?: boolean;
  className?: string;
};

function classes({ variant = "light", size, full, className }: Omit<Common, "children">) {
  return [
    s.button,
    variant !== "light" && s[variant],
    size && s[size],
    full && s.full,
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

function Roll({ children }: { children: ReactNode }) {
  return (
    <span className={s.track}>
      <span className={s.label}>{children}</span>
      <span className={s.twin} aria-hidden="true">
        {children}
      </span>
    </span>
  );
}

export function ButtonLink({
  href,
  children,
  variant,
  size,
  full,
  className,
  ...rest
}: Common & ComponentProps<typeof Link>) {
  return (
    <Link href={href} className={classes({ variant, size, full, className })} {...rest}>
      <Roll>{children}</Roll>
    </Link>
  );
}

export function Button({
  children,
  variant,
  size,
  full,
  className,
  ...rest
}: Common & ComponentProps<"button">) {
  return (
    <button className={classes({ variant, size, full, className })} {...rest}>
      <Roll>{children}</Roll>
    </button>
  );
}
