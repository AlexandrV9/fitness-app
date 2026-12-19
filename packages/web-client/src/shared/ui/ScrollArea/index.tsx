import cx from "clsx";

import scrollAreaStyles from "./ScrollArea.module.css";

import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";

export type ScrollAreaDirection = "vertical" | "horizontal" | "both";

export type ScrollAreaProps<T extends ElementType = "div"> = {
  as?: T;
  direction?: ScrollAreaDirection;
  className?: string;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "className" | "children">;

export function ScrollArea<T extends ElementType = "div">({
  as,
  direction = "vertical",
  className,
  children,
  ...props
}: ScrollAreaProps<T>) {
  const Component = as ?? "div";

  return (
    <Component
      className={cx(scrollAreaStyles.root, scrollAreaStyles[direction], className)}
      {...props}
    >
      {children}
    </Component>
  );
}

export { scrollAreaStyles };
