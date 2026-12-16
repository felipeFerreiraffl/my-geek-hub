"use client";

import { LayoutGroup } from "motion/react";
import * as m from "motion/react-m";
import AuthCard from "./AuthCard";
import AuthCta from "./AuthCta";
import AuthForm from "./AuthForm";
import { AUTH_TRANSITION } from "./helpers/constants";
import { AuthPhase } from "./helpers/types";
import { useAuthSwitch } from "./helpers/useAuthSwitch";

interface AuthSwitchProps {
  initialPhase: AuthPhase;
}

export default function AuthSwitch({ initialPhase }: AuthSwitchProps) {
  const { phase, togglePhase } = useAuthSwitch(initialPhase);
  const isLogin = phase === "login";

  const form = <AuthForm phase={phase} />;
  const cta = <AuthCta phase={phase} onSwitch={togglePhase} />;

  return (
    // Lets the cards and the connector measure each other when only one of them re-renders
    <LayoutGroup>
      <section className="flex items-center justify-center h-dvh">
        <AuthCard variant={isLogin ? "form" : "cta"} phase={phase}>
          {isLogin ? form : cta}
        </AuthCard>

        <m.div
          layout="position"
          transition={{ duration: AUTH_TRANSITION.resize }}
          className="w-20 h-[0.5px] border-xthin border-border border-dotted"
        />

        <AuthCard variant={isLogin ? "cta" : "form"} phase={phase}>
          {isLogin ? cta : form}
        </AuthCard>
      </section>
    </LayoutGroup>
  );
}
