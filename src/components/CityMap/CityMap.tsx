import labels from "@/assets/illustrations/map-labels.svg?raw";
import type { CityId } from "@/types/city";
import { classNames } from "@/utils/classNames";
import { getSvgContent } from "@/utils/svg";
import { CITY_SHAPES, NATAL_FRAME } from "./shapes";
import styles from "./CityMap.module.css";

const LABELS = getSvgContent(labels);

interface CityMapProps {
  selected: CityId;
  onSelect: (id: CityId) => void;
}

/**
 * Mapa das cidades em xilogravura. É um atalho para quem usa mouse ou toque:
 * teclado e leitor de tela usam a lista de cidades ao lado.
 */
export function CityMap({ selected, onSelect }: CityMapProps) {
  return (
    <svg
      className={styles.map}
      viewBox="0 0 1120 1290"
      width="1120"
      height="1290"
      aria-hidden="true"
      data-reveal=""
    >
      <path className={styles.frame} d={NATAL_FRAME} />
      {CITY_SHAPES.map(({ id, outline, carvings }) => (
        <g
          key={id}
          className={classNames(styles.city, id === selected && styles.selected)}
          data-city={id}
          onClick={() => onSelect(id)}
        >
          <path className={styles.land} d={outline} />
          <path className={styles.carvings} d={carvings} />
        </g>
      ))}
      <g className={styles.labels} dangerouslySetInnerHTML={LABELS} />
    </svg>
  );
}
