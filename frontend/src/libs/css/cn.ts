import clsx, { ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Merge to read custom classes and tokens
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "heading-h1",
        "heading-h2",
        "heading-h3",
        "heading-h4",
        "heading-h5",
        "body-lg",
        "body-md",
        "body-sm",
      ],
      radius: ["bs", "x-lg"],
      leading: ["heading", "body"],
    },
    classGroups: {
      "border-w": ["border-x-thin", "border-thin", "border-regular", "border-bold"],
    },
  },
});

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
