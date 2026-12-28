import { useCallback, useEffect, useState } from "react";

type Theme = "light" | "dark";

const BROWSER_COLOR: Record<Theme, string> = { light: "#f5eee3", dark: "#151d36" };

// O script do index.html aplica o tema guardado antes de a página aparecer.
const getInitialTheme = (): Theme =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light";

export function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", BROWSER_COLOR[theme]);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Sem armazenamento, a escolha vale só para esta visita.
    }
  }, [theme]);

  return { theme, toggleTheme };
}
