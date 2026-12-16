import { bricolageGrotesque, ibmPlexSans } from "@/styles/fonts";
import "@/styles/globals.css";
import { domMax, LazyMotion, MotionConfig } from "motion/react";
import React from "react";

export default function RootLayout({ children }: { children: Readonly<React.ReactNode> }) {
  const fonts = { bricolageGrotesque, ibmPlexSans };

  return (
    <html>
      <body className={`${fonts.bricolageGrotesque.className} ${fonts.ibmPlexSans.className}`}>
        <main>
          {/* strict: a full `motion` component here would load the whole bundle and skip LazyMotion */}
          <LazyMotion features={domMax} strict>
            <MotionConfig reducedMotion="user">{children}</MotionConfig>
          </LazyMotion>
        </main>
      </body>
    </html>
  );
}
