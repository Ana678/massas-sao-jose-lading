import { useTheme } from "@/hooks/useTheme";
import styles from "./ThemeToggle.module.css";

const RAYS = Array.from({ length: 10 }, (_, i) => i * 36);

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={toggleTheme}
      aria-label={isDark ? "Usar tema claro" : "Usar tema escuro"}
    >
      <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        {isDark ? (
          <path className={styles.moon} d="M30 8.5A16 16 0 1 0 39.5 30A13 13 0 0 1 30 8.5Z" />
        ) : (
          <>
            <circle cx="24" cy="24" r="8.5" />
            {RAYS.map((angle) => (
              <path
                key={angle}
                d="M24 5.5Q26 9 24 12.5Q22 9 24 5.5Z"
                transform={`rotate(${angle} 24 24)`}
              />
            ))}
          </>
        )}
      </svg>
    </button>
  );
}
