import type { Ref } from "react";
import { WhatsAppButton } from "@/components/WhatsAppButton/WhatsAppButton";
import { HOME_CITY } from "@/data/cities";
import type { City } from "@/types/city";
import { getCityLink } from "@/utils/whatsapp";
import styles from "./CitySign.module.css";

export function CitySign({ city, ref }: { city: City; ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={styles.sign} aria-live="polite" data-reveal="">
      <h3>
        {city.name} <small>{city.state}</small>
      </h3>
      <p>
        {city.id === HOME_CITY
          ? "É daqui que sai a bolacha, desde 1997."
          : "Aqui tem Massas São José. Quer saber onde fica mais perto?"}
      </p>
      <WhatsAppButton href={getCityLink(city)} variant="navy">
        Pergunte onde encontrar
      </WhatsAppButton>
    </div>
  );
}
