import { useCallback, useId, useRef, useState } from "react";
import logo from "@/assets/images/logo.svg";
import { ThemeToggle } from "@/components/ThemeToggle/ThemeToggle";
import { NAVIGATION } from "@/data/navigation";
import { useDismiss } from "@/hooks/useDismiss";
import { useStickyHeader } from "@/hooks/useStickyHeader";
import { classNames } from "@/utils/classNames";
import styles from "./Header.module.css";

export function Header() {
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const linksId = useId();
  useStickyHeader(header);

  const closeMenu = useCallback(() => {
    // Quem estava com o foco dentro do menu volta para o botão, e não para o começo da página.
    if (document.getElementById(linksId)?.contains(document.activeElement)) {
      menuButton.current?.focus();
    }
    setIsOpen(false);
  }, [linksId]);
  useDismiss(header, isOpen, closeMenu);

  return (
    <header ref={header} className={styles.header}>
      <a className={styles.brand} href="#inicio">
        <img src={logo} width="321" height="260" alt="Massas São José, desde 1997" />
      </a>
      <nav aria-label="Principal">
        <div id={linksId} className={classNames(styles.links, isOpen && styles.open)}>
          {NAVIGATION.map(({ id, label }) => (
            <a key={id} href={`#${id}`} onClick={() => setIsOpen(false)}>
              {label}
            </a>
          ))}
        </div>
        <ThemeToggle />
        <button
          ref={menuButton}
          type="button"
          className={styles.menuButton}
          aria-label={isOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={isOpen}
          aria-controls={linksId}
          onClick={() => setIsOpen(!isOpen)}
        >
          <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
            {isOpen ? (
              <path d="M12 9L24 20.5L36.5 9L39 12L27.5 24L39 36.5L36 39L24 27.5L11.5 39L9 36L20.5 24L9 12Z" />
            ) : (
              <path d="M7 11L41 10L40.5 15.5L7.5 16ZM7.5 21.5L40.5 21L41 26.5L7 27ZM7 32.5L41 32L40.5 37.5L7.5 38Z" />
            )}
          </svg>
        </button>
      </nav>
    </header>
  );
}
