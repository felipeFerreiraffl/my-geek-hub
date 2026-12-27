"use client";

import { ComponentProps, useId, useState } from "react";
import Icon from "./Icon";
import { ICONS } from "@/constants/icons";
import { FieldError } from "@/types/general.types";
import { cn } from "@/libs/css/cn";

interface FieldProps extends ComponentProps<"input"> {
  label?: string;
  error?: FieldError;
}

export default function Field({ label, id, type, error, ...props }: FieldProps) {
  const [pwdShow, setPwdShow] = useState(false);

  const isFieldPwd = type === "password";
  const resolvedType = isFieldPwd ? (pwdShow ? "text" : "password") : type;

  return (
    <div className="flex flex-col gap-1 w-full">
      <label htmlFor={id} className="font-body text-body-md text-foreground">
        {label}
      </label>

      <div
        role="textbox"
        aria-multiline
        className={cn(
          "flex items-center h-10 px-3 bg-input border-xthin border-border rounded-bs transition-colors duration-300 group",
          error
            ? "border-error/80 focus-within:border-error"
            : "border-border focus-within:border-accent",
        )}>
        <input
          id={id}
          type={resolvedType}
          className="size-full font-body text-body-md text-foreground focus:outline-none"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? error.id : undefined}
          {...props}
        />

        {isFieldPwd ? (
          <button
            tabIndex={-1}
            type="button"
            aria-label={`${pwdShow ? "Hide" : "Show"} password`}
            onClick={() => setPwdShow(!pwdShow)}>
            <Icon
              icon={pwdShow ? ICONS.status.visible.false : ICONS.status.visible.true}
              className="text-foreground"
            />
          </button>
        ) : undefined}
      </div>

      {error && (
        <span id={error.id} className="text-body-md text-error">
          {error.message}
        </span>
      )}
    </div>
  );
}
