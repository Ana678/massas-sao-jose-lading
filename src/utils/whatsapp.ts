import { COMPANY } from "@/data/company";
import type { City } from "@/types/city";

const getChatLink = (text: string) =>
  `https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(text)}`;

export const getContactLink = () => getChatLink(`Olá! Vim pelo site da ${COMPANY.name}.`);

export const getResellerLink = () =>
  getChatLink(`Olá! Vim pelo site e quero ser revendedor da ${COMPANY.name}.`);

export const getCityLink = (city: City) =>
  getChatLink(`Olá! Vim pelo site. Onde encontro a bolacha em ${city.name}?`);

export const formatPhone = (phone: string) =>
  phone.replace(/^55(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3");
