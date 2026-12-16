import { cn } from "@/libs/css/cn";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { ReactNode } from "react";
import { AUTH_CARD_STYLES, AUTH_TRANSITION } from "./helpers/constants";
import { AuthCardVariant, AuthPhase } from "./helpers/types";

interface AuthCardProps {
  variant: AuthCardVariant;
  phase: AuthPhase;
  children: ReactNode;
}

export default function AuthCard({ variant, phase, children }: AuthCardProps) {
  const style = AUTH_CARD_STYLES[variant];

  return (
    <m.div
      layout
      initial={false}
      animate={{ borderRadius: style.radius }}
      transition={{ duration: AUTH_TRANSITION.resize }}
      className="bg-card">
      <AnimatePresence mode="wait" initial={false}>
        {/* Border lives here, not on the card, so it fades with the content and skips the resize */}
        <m.div
          key={variant}
          initial={{ opacity: 0 }}
          animate={{
            opacity: 1,
            transition: { duration: AUTH_TRANSITION.fade, delay: AUTH_TRANSITION.resize },
          }}
          exit={{ opacity: 0, transition: { duration: AUTH_TRANSITION.fade } }}
          className={cn("border-xthin border-border", style.content)}>
          {children}
        </m.div>
      </AnimatePresence>
    </m.div>
  );
}
