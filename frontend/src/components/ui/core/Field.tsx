"use client";

import { ICONS } from "@/constants/icons";
import { cn } from "@/libs/css/cn";
import { ComponentProps, useId, useState } from "react";
import Icon from "./Icon";

interface FieldProps extends ComponentProps<"input"> {
  label?: string;
  error?: string;
}

export default function Field({ label, id, type, error, ...props }: FieldProps) {
  const genId = useId();
  const fieldId = id ?? genId;
  const errorId = `${fieldId}-error`;

  const [pwdShow, setPwdShow] = useState(false);

  const isFieldPwd = type === "password";
  const resolvedType = isFieldPwd ? (pwdShow ? "text" : "password") : type;

  return (
    <div className="flex flex-col gap-1 w-full">
      <label htmlFor={fieldId} className="font-body text-body-md text-foreground">
        {label}
      </label>

      <div
        className={cn(
          "flex items-center h-10 px-3 bg-input border-xthin border-border rounded-bs transition-colors duration-300 group",
          error
            ? "border-error/80 focus-within:border-error"
            : "border-border focus-within:border-accent",
        )}>
        <input
          id={fieldId}
          type={resolvedType}
          className="size-full font-body text-body-md text-foreground focus:outline-none"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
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
        <span id={errorId} className="text-body-md text-error">
          {error}
        </span>
      )}
    </div>
  );
}
