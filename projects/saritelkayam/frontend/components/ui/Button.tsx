import {
  type ButtonHTMLAttributes,
  type AnchorHTMLAttributes,
  type ReactNode,
} from "react";

type ButtonSize = "sm" | "md" | "lg";
type ButtonVariant = "primary" | "secondary" | "outline";

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  disabled?: boolean;
}

interface ButtonProps
  extends BaseProps, ButtonHTMLAttributes<HTMLButtonElement> {
  onClick?: () => void;
  href?: never;
}

interface LinkButtonProps
  extends BaseProps, AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  onClick?: never;
}

type Props = ButtonProps | LinkButtonProps;

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[#4A0D1E] text-white hover:bg-[#5E1428] focus-visible:bg-[#5E1428]",
  secondary:
    "bg-[#7B3D45] text-white hover:bg-[#612D34] focus-visible:bg-[#612D34]",
  outline:
    "border-2 border-[#4A0D1E] text-[#4A0D1E] hover:bg-[#4A0D1E] hover:text-white focus-visible:bg-[#4A0D1E] focus-visible:text-white",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-sm rounded-lg",
  md: "px-5 py-2.5 text-base rounded-xl",
  lg: "px-7 py-3 text-lg rounded-2xl",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  disabled = false,
  ...rest
}: Props) {
  const base =
    "inline-flex items-center justify-center font-body font-medium transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:btn-focus";

  const classes = `${base} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;

  if ("href" in rest && rest.href) {
    return (
      <a
        href={rest.href}
        className={classes}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : undefined}
        {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      className={classes}
      disabled={disabled}
      {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {children}
    </button>
  );
}

export default Button;
