import Field from "@/components/ui/core/Field";
import { ComponentProps } from "react";

export type AuthPhase = "login" | "register";
export type AuthCardVariant = "form" | "cta";

export interface AuthField<TName extends string> {
  name: TName;
  label: string;
  input?: Omit<ComponentProps<typeof Field>, "name" | "label" | "error">;
}

export interface AuthContent {
  title: string;
  description: string;
  action: string;
  secondaryActionLabel: string;
  secondaryAction: string;
}

export interface AuthCardStyle {
  radius: number;
  content: string;
}
