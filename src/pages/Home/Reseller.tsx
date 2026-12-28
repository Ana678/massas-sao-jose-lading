import { Road } from "@/components/Road/Road";
import { WhatsAppButton } from "@/components/WhatsAppButton/WhatsAppButton";
import { getResellerLink } from "@/utils/whatsapp";
import styles from "./Reseller.module.css";

export function Reseller() {
  return (
    <section className={styles.reseller} id="revenda">
      <div className={styles.heading}>
        <h2 data-reveal="">Venha ser nosso revendedor também</h2>
        <div data-reveal="">
          <p className={styles.lead}>Nossa bolacha já está em onze cidades.</p>
          <p className={styles.invite}>
            Falta parar na porta do seu comércio. Chame no WhatsApp e leve a Massas São José para o
            seu balcão.
          </p>
          <WhatsAppButton href={getResellerLink()}>Quero revender</WhatsAppButton>
        </div>
      </div>
      <Road />
    </section>
  );
}
