import { useState } from "react";
import { AuthPhase } from "./types";

export const useAuthSwitch = (initialPhase: AuthPhase) => {
  const [phase, setPhase] = useState<AuthPhase>(initialPhase);

  const togglePhase = () => {
    const nextPhase = phase === "login" ? "register" : "login";
    setPhase(nextPhase);

    const params = new URLSearchParams(window.location.search);
    params.set("method", nextPhase);
    // Not router.replace: that would navigate, while this only syncs the URL
    window.history.replaceState(null, "", `?${params}`);
  };

  return { phase, togglePhase };
};
