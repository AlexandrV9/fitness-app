import cx from "clsx";

import { Flex } from "../Flex";
import { Typography, type TypographyVariant } from "../Typography";
import styles from "./Card.module.css";

import type { CSSProperties, HTMLAttributes, JSX, ReactNode, Ref } from "react";

export const CardVariant = {
  outline: "outline",
  primary: "primary",
} as const;

export type CardProps = HTMLAttributes<HTMLOrSVGElement> & {
  ref?: Ref<HTMLElement>;
  as?: keyof JSX.IntrinsicElements;
  variant?: keyof typeof CardVariant;
  children: ReactNode;
  className?: string;
  withPadding?: boolean;
  withGap?: boolean;
};

export function Card({
  as = "div",
  variant = "outline",
  children,
  className,
  withGap = true,
  withPadding = true,
  ...props
}: CardProps) {
  return (
    <Flex
      as={as}
      direction="column"
      isFullWidth
      className={cx(
        styles.card,
        styles[`variant_${variant}`],
        withPadding && styles.withPadding,
        withGap && styles.withGap,
        className,
      )}
      {...props}
    >
      {children}
    </Flex>
  );
}

export type CardTitleProps = { children: ReactNode; variant?: TypographyVariant };

const Title = ({ children, variant = "h_2" }: CardTitleProps) => {
  return <Typography variant={variant}>{children}</Typography>;
};

export type CardHeaderProps = {
  children: ReactNode;
  className?: string;
  withPadding?: boolean;
  withBottomBorder?: boolean;
  align?: CSSProperties["alignItems"];
};

const Header = ({
  children,
  className,
  withPadding = false,
  withBottomBorder = false,
  align,
}: CardHeaderProps) => {
  return (
    <Flex
      justify="space-between"
      isFullWidth
      align={align}
      className={cx(
        styles.card__header,
        className,
        withPadding && styles.withPadding,
        withBottomBorder && styles.withBottomBorder,
      )}
    >
      {children}
    </Flex>
  );
};

export type CardBodyProps = { children: ReactNode; className?: string; withPadding?: boolean };

const Body = ({ children, className, withPadding = false }: CardBodyProps) => {
  return (
    <div className={cx(styles.card__body, className, withPadding && styles.withPadding)}>
      {children}
    </div>
  );
};

Card.Header = Header;
Card.Title = Title;
Card.Body = Body;
