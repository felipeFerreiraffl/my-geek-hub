import { EyeClosedIcon, EyeIcon, GithubLogoIcon, LinkedinLogoIcon } from "@phosphor-icons/react";
import type { Icon, IconWeight } from "@phosphor-icons/react";
import type { ComponentProps } from "react";

type IconComponentProps = ComponentProps<Icon>;

const withWeight = (IconComponent: Icon, weight: IconWeight) => {
  const WeightedIcon = (props: IconComponentProps) => <IconComponent weight={weight} {...props} />;

  WeightedIcon.displayName = `${IconComponent.displayName ?? "Icon"}(${weight})`;

  return WeightedIcon;
};

export const ICONS = {
  general: {},
  arrows: {},
  status: {
    visible: {
      true: EyeIcon,
      false: EyeClosedIcon,
    },
  },
  social: {
    github: withWeight(GithubLogoIcon, "fill"),
    linkedin: withWeight(LinkedinLogoIcon, "fill"),
  },
};
