import logo from "@/assets/images/logo.svg";
import { InstagramIcon } from "@/components/Icons/InstagramIcon";
import { COMPANY } from "@/data/company";
import { getContactLink } from "@/utils/whatsapp";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <a href="#inicio">
        <img
          src={logo}
          width="321"
          height="260"
          loading="lazy"
          alt="Massas São José, voltar ao começo"
        />
      </a>
      <div>
        <p>
          Produto artesanal do Seridó
          <br />
          Ipueira, Rio Grande do Norte
        </p>
        <a
          className={styles.instagram}
          href={`https://www.instagram.com/${COMPANY.instagram}/`}
          target="_blank"
          rel="noopener"
          aria-label={`Instagram: @${COMPANY.instagram}`}
        >
          <InstagramIcon />@{COMPANY.instagram}
        </a>
      </div>
      <a className={styles.contact} href={getContactLink()} target="_blank" rel="noopener">
        Fale com a gente
      </a>
    </footer>
  );
}
