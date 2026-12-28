import { useRef } from "react";
import sunCookie from "@/assets/images/sun-cookie.webp";
import { WhatsAppButton } from "@/components/WhatsAppButton/WhatsAppButton";
import { useSunset } from "@/hooks/useSunset";
import { getContactLink } from "@/utils/whatsapp";
import styles from "./Hero.module.css";

export function Hero() {
  const sun = useRef<HTMLDivElement>(null);
  useSunset(sun);

  return (
    <section className={styles.hero} id="inicio">
      <div className={styles.text}>
        <h1>O sol do Seridó tem gosto de bolacha</h1>
        <p>Bolacha artesanal, feita em Ipueira, no Rio Grande do Norte, desde 1997.</p>
        <div className={styles.actions}>
          <WhatsAppButton href={getContactLink()}>Faça seu pedido</WhatsAppButton>
        </div>
      </div>
      <div ref={sun} className={styles.sun} aria-hidden="true">
        <div className={styles.rays} />
        <img src={sunCookie} width="640" height="640" alt="" fetchPriority="high" />
      </div>
      <div
        className={styles.hills}
        role="img"
        aria-label="Ilustração em xilogravura de uma cidadezinha do Seridó, com serras, igreja, casas e mandacarus"
      />
    </section>
  );
}
