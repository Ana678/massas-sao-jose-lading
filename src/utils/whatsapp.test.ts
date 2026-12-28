import { expect, it } from "vitest";
import { CITIES } from "@/data/cities";
import { formatPhone, getCityLink, getContactLink, getResellerLink } from "./whatsapp";

const getText = (link: string) => new URL(link).searchParams.get("text");

it("abre a conversa com o número da empresa", () => {
  expect(getContactLink()).toMatch(/^https:\/\/wa\.me\/5584996559094\?text=/);
});

it("escreve uma mensagem para cada assunto", () => {
  expect(getText(getContactLink())).toBe("Olá! Vim pelo site da Massas São José.");
  expect(getText(getResellerLink())).toBe(
    "Olá! Vim pelo site e quero ser revendedor da Massas São José.",
  );
  expect(getText(getCityLink(CITIES[1]))).toBe(
    "Olá! Vim pelo site. Onde encontro a bolacha em Caicó?",
  );
});

it("formata o telefone", () => {
  expect(formatPhone("5584996559094")).toBe("(84) 99655-9094");
});
