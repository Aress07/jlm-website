import Link from "next/link";
import type { ComponentProps } from "react";
import { buttonClassName } from "@/components/ui/Button";

type AdminLinkButtonProps = ComponentProps<typeof Link> & {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "accent";
  size?: "sm" | "md" | "lg";
};

/**
 * LinkButton for /admin. The site-wide LinkButton uses next-intl's
 * locale-aware Link, which needs the public layout's intl provider; /admin is
 * its own root layout without one, so using it there crashed the page
 * ("No intl context found"). Admin URLs are not localized, so plain next/link.
 */
export function AdminLinkButton({
  variant,
  size,
  className,
  ...props
}: AdminLinkButtonProps) {
  return (
    <Link
      className={buttonClassName({ variant, size, className })}
      {...props}
    />
  );
}
