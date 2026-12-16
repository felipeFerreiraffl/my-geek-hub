import Button from "@/components/ui/core/Button";
import { AUTH_CONTENT } from "./helpers/constants";
import { AuthPhase } from "./helpers/types";

interface AuthCtaProps {
  phase: AuthPhase;
  onSwitch: () => void;
}

export default function AuthCta({ phase, onSwitch }: AuthCtaProps) {
  const content = AUTH_CONTENT[phase];

  return (
    <>
      <span className="font-body leading-body text-foreground text-center">
        {content.secondaryActionLabel}
      </span>

      <Button label={content.secondaryAction} onClick={onSwitch} />
    </>
  );
}
