import { Scene } from "@/components/Scene/Scene";
import { STEPS } from "@/data/steps";
import { classNames } from "@/utils/classNames";
import { CoffeeVideo } from "./CoffeeVideo";
import styles from "./Process.module.css";

export function Process() {
  return (
    <section
      className={classNames("torn", styles.process)}
      id="processo"
      aria-labelledby="process-title"
    >
      <div className={styles.heading} data-reveal="">
        <h2 id="process-title">Da massa pro café</h2>
      </div>
      <ol className={styles.steps} data-reveal="">
        {STEPS.map(({ scene, name, description }) => (
          <li key={scene} className={scene === "bake" ? styles.wide : undefined}>
            <Scene id={scene} />
            <h3>{name}</h3>
            <p>{description}</p>
          </li>
        ))}
      </ol>
      <CoffeeVideo />
    </section>
  );
}
