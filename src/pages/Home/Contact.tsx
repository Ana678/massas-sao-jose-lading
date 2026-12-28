import largePhoto from "@/assets/images/coffee-table-1400.webp";
import hugePhoto from "@/assets/images/coffee-table-2000.webp";
import photo from "@/assets/images/coffee-table-800.webp";
import { WhatsAppIcon } from "@/components/Icons/WhatsAppIcon";
import { COMPANY } from "@/data/company";
import { formatPhone, getContactLink } from "@/utils/whatsapp";
import styles from "./Contact.module.css";

export function Contact() {
  return (
    <section className={styles.contact} id="contato">
      <img
        loading="lazy"
        src={largePhoto}
        srcSet={`${photo} 800w, ${largePhoto} 1400w, ${hugePhoto} 2000w`}
        sizes="(max-width: 860px) 100vw, 55vw"
        width="2000"
        height="1502"
        alt="Mesa de café posta com xícaras da Massas São José e bolachas"
      />
      <div>
        <h2 data-reveal="">Pode passar o café.</h2>
        <p data-reveal="">A bolacha é com a gente. Para pedir ou revender, chame por aqui:</p>
        <a
          className={styles.whatsapp}
          href={getContactLink()}
          target="_blank"
          rel="noopener"
          data-reveal=""
        >
          <WhatsAppIcon />
          <span>
            WhatsApp <small>{formatPhone(COMPANY.whatsapp)}</small>
          </span>
        </a>
      </div>
    </section>
  );
}
