"use client";

import { cn } from "@/libs/css/cn";
import { SVGIcon } from "@/types/general.types";

interface IconProps {
  icon: SVGIcon;
  label?: string;
  className?: string;
}

export default function Icon({ icon: Component, className, label }: IconProps) {
  return (
    <Component
      className={cn("shrink-0", className)}
      role={label ? "img" : undefined}
      aria-label={label}
    />
  );
}
