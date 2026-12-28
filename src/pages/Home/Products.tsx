import { PRODUCTS, SWEETS } from "@/data/products";
import styles from "./Products.module.css";

export function Products() {
  return (
    <section className={styles.products} id="bolachas">
      <h2 data-reveal="">Qual é a sua?</h2>
      <ul>
        {PRODUCTS.map(({ id, name, note, photo, largePhoto, alt }) => (
          <li key={id}>
            <h3 data-reveal="">{name}</h3>
            {note && <p data-reveal="">{note}</p>}
            <img
              loading="lazy"
              src={photo}
              srcSet={`${photo} 700w, ${largePhoto} 1400w`}
              sizes="(max-width: 760px) 100vw, 50vw"
              width="1400"
              height="597"
              alt={alt}
              data-reveal=""
            />
          </li>
        ))}
      </ul>
      <p className={styles.sweets} data-reveal="">
        <strong>E tem doce também</strong> {SWEETS}
      </p>
    </section>
  );
}
