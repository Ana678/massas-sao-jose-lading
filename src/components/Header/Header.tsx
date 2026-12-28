import { useRef } from "react";
import logo from "@/assets/images/logo.svg";
import { ThemeToggle } from "@/components/ThemeToggle/ThemeToggle";
import { NAVIGATION } from "@/data/navigation";
import { useStickyHeader } from "@/hooks/useStickyHeader";
import styles from "./Header.module.css";

export function Header() {
  const header = useRef<HTMLElement>(null);
  useStickyHeader(header);

  return (
    <header ref={header} className={styles.header}>
      <a className={styles.brand} href="#inicio">
        <img src={logo} width="321" height="260" alt="Massas São José, desde 1997" />
      </a>
      <nav aria-label="Principal">
        {NAVIGATION.map(({ id, label, hideOnPhone }) => (
          <a key={id} href={`#${id}`} className={hideOnPhone ? styles.hideOnPhone : undefined}>
            {label}
          </a>
        ))}
        <ThemeToggle />
      </nav>
    </header>
  );
}
