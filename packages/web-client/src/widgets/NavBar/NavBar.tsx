import { useLocation } from "@tanstack/react-router";
import clsx from "clsx";

import { navItems } from "./constants";
import { NavBarItem } from "./Item";
import styles from "./NavBar.module.css";

import type { HTMLAttributes } from "react";

export type NavBarProps = HTMLAttributes<HTMLDivElement>;

export function NavBar({ className, ...props }: NavBarProps) {
  const location = useLocation();

  return (
    <div className={clsx(styles.root, className)} {...props}>
      <nav className={styles.content}>
        <ul className={styles.list}>
          {navItems.map((item) => (
            <NavBarItem
              key={item.id}
              {...item}
              isActive={checkIsActive(item.href, location.pathname)}
            />
          ))}
        </ul>
      </nav>
    </div>
  );
}

function checkIsActive(href: string, path: string) {
  return href === "/" ? path === "/" : path.startsWith(href);
}
