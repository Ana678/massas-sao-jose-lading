import { useId, useState } from "react";
import { CITIES } from "@/data/cities";
import type { CityId } from "@/types/city";
import styles from "./CityList.module.css";

interface CityListProps {
  selected: CityId;
  onSelect: (id: CityId) => void;
}

export function CityList({ selected, onSelect }: CityListProps) {
  const [isOpen, setIsOpen] = useState(false);
  const listId = useId();

  return (
    <>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={() => setIsOpen(!isOpen)}
        data-reveal=""
      >
        {isOpen ? "Esconder as cidades" : "Ver todas as cidades"}
      </button>
      <ul
        id={listId}
        className={styles.list}
        aria-label="Cidades onde tem a bolacha"
        data-reveal=""
      >
        {CITIES.map(({ id, name, state }) => (
          <li key={id}>
            <button type="button" aria-pressed={id === selected} onClick={() => onSelect(id)}>
              <span>
                {name} <small>{state}</small>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
