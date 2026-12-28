import { useRef, type CSSProperties } from "react";
import car from "@/assets/illustrations/car.svg";
import wheel from "@/assets/illustrations/wheel.svg";
import { CITIES, ROAD_STOPS } from "@/data/cities";
import { useInView } from "@/hooks/useInView";
import { classNames } from "@/utils/classNames";
import styles from "./Road.module.css";

const STOPS = ROAD_STOPS.map((id) => CITIES.find((city) => city.id === id)!);
const LOOP = [...STOPS, ...STOPS]; // a estrada passa duas vezes para emendar sem corte

export function Road() {
  const road = useRef<HTMLDivElement>(null);
  const isInView = useInView(road);

  return (
    <div
      ref={road}
      className={classNames(styles.road, !isInView && styles.paused)}
      aria-hidden="true"
    >
      <div className={styles.landscape}>
        {LOOP.map(({ name, state }, i) => (
          <span key={i} style={{ "--position": i } as CSSProperties}>
            {name} <small>{state}</small>
          </span>
        ))}
      </div>
      <div className={styles.car}>
        <div className={styles.headlight} />
        <img className={styles.body} src={car} width="840" height="430" alt="" />
        <img className={styles.wheel} src={wheel} width="140" height="140" alt="" />
        <img
          className={classNames(styles.wheel, styles.front)}
          src={wheel}
          width="140"
          height="140"
          alt=""
        />
      </div>
    </div>
  );
}
