import AuthSwitch from "./AuthSwitch";
import { parseAuthPhase } from "./helpers/utils";

interface AuthScreenProps {
  method?: string | string[];
}

export default function AuthScreen({ method }: AuthScreenProps) {
  return <AuthSwitch initialPhase={parseAuthPhase(method)} />;
}
