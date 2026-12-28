import largePhoto from "@/assets/images/family-1400.webp";
import hugePhoto from "@/assets/images/family-2000.webp";
import photo from "@/assets/images/family-800.webp";
import { Verse } from "@/components/Verse/Verse";
import { classNames } from "@/utils/classNames";
import styles from "./Family.module.css";

const VERSE = [
  "O pai pôs a mão na massa,",
  "o filho pegou a estrada.",
  "Onde o carro dele para,",
  "tem café e tem risada,",
  "e da bolacha que chega",
  "não sobra nem a quebrada.",
];

export function Family() {
  return (
    <section className={classNames("torn", styles.family)} id="familia">
      <figure data-reveal="">
        <div className={styles.frame}>
          <img
            loading="lazy"
            src={largePhoto}
            srcSet={`${photo} 800w, ${largePhoto} 1400w, ${hugePhoto} 2000w`}
            sizes="(max-width: 860px) 100vw, 55vw"
            width="2000"
            height="1500"
            alt="Dois homens com a camisa da Massas São José sentados à mesa, com café e bolachas"
          />
        </div>
        <figcaption>Alef Júnior e José Araújo</figcaption>
      </figure>
      <div>
        <h2 data-reveal="">De pai para filho</h2>
        <p data-reveal="">
          A dedicação se propagou para os filhos, e hoje Alef Júnior é o principal representante de
          vendas da empresa. Eles, juntamente com seus funcionários, fazem essa história acontecer
          diariamente.
        </p>
        <Verse className={styles.verse} lines={VERSE} />
      </div>
    </section>
  );
}
