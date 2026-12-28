import type { ReactNode } from "react";
import { classNames } from "@/utils/classNames";
import styles from "./WhatsAppButton.module.css";

interface WhatsAppButtonProps {
  href: string;
  variant?: "gold" | "navy";
  children: ReactNode;
}

export function WhatsAppButton({ href, variant = "gold", children }: WhatsAppButtonProps) {
  return (
    <a
      className={classNames(styles.button, styles[variant])}
      href={href}
      target="_blank"
      rel="noopener"
    >
      {children}
    </a>
  );
}
