import { Fragment } from "react";
import { classNames } from "@/utils/classNames";
import styles from "./Verse.module.css";

interface VerseProps {
  lines: string[];
  className?: string;
}

export function Verse({ lines, className }: VerseProps) {
  return (
    <p className={classNames(styles.verse, className)} data-reveal="">
      {lines.map((line, i) => (
        <Fragment key={line}>
          {i > 0 && <br />}
          {line}
        </Fragment>
      ))}
    </p>
  );
}
