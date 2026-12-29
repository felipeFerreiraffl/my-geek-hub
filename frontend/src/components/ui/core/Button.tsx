import { cn } from "@/libs/css/cn";
import { ComponentProps } from "react";

type ButtonVariant = "default" | "secondary";

interface ButtonStyle {
  button: string;
  border: string;
  label: string;
}

const BUTTON_VARIANTS: Record<ButtonVariant, ButtonStyle> = {
  default: {
    button: "bg-accent border-accent enabled:hover:bg-transparent disabled:bg-pressed",
    border:
      "border-accent group-enabled/button:group-hover/button:border-hover group-enabled/button:group-active/button:border-pressed",
    label:
      "text-accent-foreground group-enabled/button:group-hover/button:text-hover group-enabled/button:group-active/button:text-pressed",
  },
  secondary: {
    button: "bg-transparent border-foreground enabled:hover:border-accent disabled:border-muted",
    border: "border-foreground group-enabled/button:group-hover/button:border-accent",
    label:
      "text-foreground group-enabled/button:group-hover/button:text-accent group-disabled/button:text-muted",
  },
};

interface ButtonProps extends ComponentProps<"button"> {
  variant?: ButtonVariant;
  label: string;
}

export default function Button({ label, variant = "default", className, ...props }: ButtonProps) {
  const corners: { key: string; className: string }[] = [
    {
      key: "top-left",
      className: "-top-0.5 -left-0.5 border-t-2 border-l-2 group-hover/button:translate-1",
    },
    {
      key: "top-right",
      className:
        "-top-0.5 -right-0.5 border-t-2 border-r-2 group-hover/button:translate-y-1 group-hover/button:-translate-x-1",
    },
    {
      key: "bottom-right",
      className:
        "-bottom-0.5 -right-0.5 border-b-2 border-r-2 group-hover/button:-translate-y-1 group-hover/button:-translate-x-1",
    },
    {
      key: "bottom-left",
      className:
        "-bottom-0.5 -left-0.5 border-b-2 border-l-2 group-hover/button:-translate-y-1 group-hover/button:translate-x-1",
    },
  ];

  return (
    <button
      className={cn(
        "group/button relative grid place-items-center bg-transparent py-1.5 px-6 border-thin rounded-md transition-all duration-300 ease-in-out",
        "disabled:opacity-60 disabled:cursor-not-allowed",
        "focus-visible:outline-accent focus-visible:outline-1 focus-visible:outline-offset-1",
        BUTTON_VARIANTS[variant].button,
        className,
      )}
      {...props}>
      {corners.map((cor) => (
        <div
          key={cor.key}
          className={cn(
            "absolute size-2 aspect-square transition-all duration-300 ease-out opacity-0",
            "group-enabled/button:group-hover/button:opacity-100",
            cor.className,
            BUTTON_VARIANTS[variant].border,
          )}
        />
      ))}

      <span
        className={cn(
          "font-body text-body-md text-accent-foreground font-medium uppercase transition-colors duration-300",
          BUTTON_VARIANTS[variant].label,
        )}>
        {label}
      </span>
    </button>
  );
}
