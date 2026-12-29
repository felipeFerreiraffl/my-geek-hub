import Button from "@/components/ui/core/Button";
import Field from "@/components/ui/core/Field";
import { useLogin } from "@/hooks/queries/auth";
import { AUTH_CONTENT, LOGIN_FIELDS, REGISTER_FIELDS } from "./helpers/constants";
import { AuthPhase } from "./helpers/types";

interface AuthFormProps {
  phase: AuthPhase;
}

export default function AuthForm({ phase }: AuthFormProps) {
  const { onSubmit, register, errors, isPending } = useLogin();
  const content = AUTH_CONTENT[phase];

  return (
    <>
      <div className="flex flex-col items-center gap-1">
        <h1 className="font-heading font-semibold text-heading-h4 text-foreground">
          {content.title}
        </h1>
        <p className="font-body leading-body text-muted">{content.description}</p>
      </div>

      {phase === "login" ? (
        <form id="loginForm" onSubmit={onSubmit} noValidate className="w-full flex flex-col gap-5">
          {LOGIN_FIELDS.map((field) => (
            <Field
              key={field.input?.id}
              label={field.label}
              {...field.input}
              {...register(field.name)}
              error={errors[field.name]?.message}
            />
          ))}
        </form>
      ) : (
        <form id="registerForm" className="w-full flex flex-col gap-5">
          {REGISTER_FIELDS.map((field) => (
            <Field key={field.input?.id} name={field.name} label={field.label} {...field.input} />
          ))}
        </form>
      )}

      <Button
        type="submit"
        variant="secondary"
        label={content.action}
        form={phase === "login" ? "loginForm" : "registerForm"}
        disabled={phase === "login" && isPending}
      />
    </>
  );
}
