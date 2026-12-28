import house from "@/assets/illustrations/house.svg";
import { Verse } from "@/components/Verse/Verse";
import styles from "./Story.module.css";

const VERSE = [
  "Foi no ano noventa e sete,",
  "na cozinha do seu lar:",
  "José Araújo, um dia,",
  "começou a trabalhar.",
  "Pôs na massa zelo e sonho",
  "e botou tudo pra assar.",
];

export function Story() {
  return (
    <section className={styles.story} id="historia">
      <figure className={styles.cover}>
        <p className={styles.year}>1997</p>
        <img
          loading="lazy"
          src={house}
          width="900"
          height="900"
          alt="Ilustração em xilogravura de uma casa simples com fumaça saindo da chaminé"
        />
      </figure>
      <div className={styles.text}>
        <h2 data-reveal="">Começou na cozinha de casa</h2>
        <p data-reveal="">
          Em 1997, José Araújo começou a construir seu sonho em uma pequena cozinha da sua casa,
          dedicando-se à qualidade e à autenticidade do seu produto.
        </p>
        <p data-reveal="">
          Aos poucos, o sonho foi se tornando realidade. A paixão e a dedicação transformaram um
          sonho modesto em uma empresa respeitada e admirada no Seridó.
        </p>
        <Verse className={styles.verse} lines={VERSE} />
      </div>
    </section>
  );
}
