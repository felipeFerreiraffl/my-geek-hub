import Button from "@/components/ui/core/Button";
import Field from "@/components/ui/core/Field";
import { AUTH_CONTENT } from "./helpers/constants";
import { AuthPhase } from "./helpers/types";

interface AuthFormProps {
  phase: AuthPhase;
}

export default function AuthForm({ phase }: AuthFormProps) {
  const content = AUTH_CONTENT[phase];

  return (
    <>
      <div className="flex flex-col items-center gap-1">
        <h1 className="font-heading font-semibold text-heading-h4 text-foreground">
          {content.title}
        </h1>
        <p className="font-body leading-body text-muted">{content.description}</p>
      </div>

      <div className="w-full flex flex-col gap-5">
        {content.fields.map((field) => (
          <Field key={field.input.id} label={field.label} {...field.input} />
        ))}
      </div>

      <Button label={content.action} />
    </>
  );
}
