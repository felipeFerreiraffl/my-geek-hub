"use client";

import { ComponentProps, useState } from "react";
import Icon from "./Icon";
import { ICONS } from "@/constants/icons";

interface FieldProps extends ComponentProps<"input"> {
  label?: string;
}

export default function Field({ label, id, type, ...props }: FieldProps) {
  const [pwdShow, setPwdShow] = useState(false);

  const isFieldPwd = type === "password";
  const resolvedType = isFieldPwd ? (pwdShow ? "text" : "password") : type;

  return (
    <div className="flex flex-col gap-1 w-full">
      <label htmlFor={id} className="font-body text-sm text-foreground">
        {label}
      </label>

      <div className="flex items-center h-10 px-3 bg-input border-[0.5px] border-border rounded-bs transition-colors duration-300 focus-within:border-accent">
        <input
          id={id}
          type={resolvedType}
          className="size-full font-body text-sm text-foreground leading-normal focus:outline-none"
          {...props}
        />

        {isFieldPwd ? (
          <button tabIndex={-1} onClick={() => setPwdShow(!pwdShow)}>
            <Icon
              icon={pwdShow ? ICONS.status.visible.false : ICONS.status.visible.true}
              className="text-foreground"
            />
          </button>
        ) : undefined}
      </div>
    </div>
  );
}
