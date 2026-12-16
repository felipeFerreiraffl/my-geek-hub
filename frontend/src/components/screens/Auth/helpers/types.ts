import Field from "@/components/ui/core/Field";
import { ComponentProps } from "react";

export type AuthPhase = "login" | "register";

export type AuthCardVariant = "form" | "cta";

export interface AuthContent {
  title: string;
  description: string;
  fields: { label: string; input: ComponentProps<typeof Field> }[];
  action: string;
  secondaryActionLabel: string;
  secondaryAction: string;
}

export interface AuthCardStyle {
  radius: number;
  content: string;
}
