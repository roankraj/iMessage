import type { DetailedHTMLProps, HTMLAttributes } from "react";

type IonIconProps = DetailedHTMLProps<
  HTMLAttributes<HTMLElement>,
  HTMLElement
> & {
  name?: string;
  size?: "small" | "large";
  color?: string;
};

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "ion-icon": IonIconProps;
    }
  }
}
