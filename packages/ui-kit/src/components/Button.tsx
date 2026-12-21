import type { ButtonHTMLAttributes } from "react";
import type { SVGProps } from "react";

import LogoSvg from "../assets/logo.svg?react";

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  loading?: boolean;
}

export function Button({
  children,
  variant = "primary",
  loading = false,
  disabled = false,
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`ui-button ui-button-${variant} ${className}`}
    >
      {loading && (
        <span
          className="ui-spinner"
          aria-hidden="true"
        />
      )}

      {children}
    </button>
  );
}

export function BrandIcon(
  props: SVGProps<SVGSVGElement>,
) {
  return <LogoSvg aria-hidden="true" {...props} />;
}