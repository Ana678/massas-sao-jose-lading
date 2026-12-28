import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { CityList } from "@/components/CityList/CityList";
import { CityMap } from "@/components/CityMap/CityMap";
import { CitySign } from "@/components/CitySign/CitySign";
import { CITIES, HOME_CITY } from "@/data/cities";
import type { CityId } from "@/types/city";
import { isSmallScreen } from "@/utils/media";
import styles from "./WhereToFind.module.css";

export function WhereToFind() {
  const [selected, setSelected] = useState(HOME_CITY);
  const sign = useRef<HTMLDivElement>(null);
  const city = CITIES.find(({ id }) => id === selected)!;

  const selectFromList = (id: CityId) => {
    flushSync(() => setSelected(id));
    // No celular a placa pode estar acima da tela quando se escolhe pela lista.
    if (isSmallScreen()) sign.current?.scrollIntoView({ block: "nearest" });
  };

  return (
    <section className={styles.where} id="onde">
      <div className={styles.heading}>
        <h2 data-reveal="">Onde tem</h2>
        <p data-reveal="">
          Na bodega, no mercadinho, na padaria. Toque na sua cidade e pergunte onde encontrar.
        </p>
      </div>
      <div className={styles.map}>
        <CityMap selected={selected} onSelect={setSelected} />
      </div>
      <div>
        <CitySign ref={sign} city={city} />
        <CityList selected={selected} onSelect={selectFromList} />
      </div>
    </section>
  );
}
