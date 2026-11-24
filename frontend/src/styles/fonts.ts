import { Bricolage_Grotesque, IBM_Plex_Sans } from "next/font/google";

export const bricolageGrotesque = Bricolage_Grotesque({
  display: "swap",
  subsets: ["latin"],
  weight: ["600", "700"],
  style: "normal",
  fallback: ["system-ui", "arial"],
});

export const ibmPlexSans = IBM_Plex_Sans({
  display: "swap",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  style: "normal",
  fallback: ["system-ui", "arial"],
});
