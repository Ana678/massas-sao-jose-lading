import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { App } from "@/App";
import { CITIES } from "@/data/cities";
import { PRODUCTS } from "@/data/products";

const getMessage = (link: HTMLElement) =>
  new URL(link.getAttribute("href")!).searchParams.get("text");

const getSignLink = () => screen.getByRole("link", { name: "Pergunte onde encontrar" });

it("mostra todas as bolachas e cidades", () => {
  render(<App />);

  for (const { name } of PRODUCTS) {
    expect(screen.getByRole("heading", { level: 3, name })).toBeInTheDocument();
  }
  const list = screen.getByRole("list", { name: "Cidades onde tem a bolacha" });
  expect(within(list).getAllByRole("button")).toHaveLength(CITIES.length);
});

it("não tem link interno quebrado", () => {
  const { container } = render(<App />);

  const anchors = [...container.querySelectorAll('a[href^="#"]')];
  expect(anchors.length).toBeGreaterThan(0);
  for (const anchor of anchors) {
    expect(container.querySelector(anchor.getAttribute("href")!)).not.toBeNull();
  }
});

it("pergunta pela cidade escolhida na lista", async () => {
  const user = userEvent.setup();
  render(<App />);
  expect(getMessage(getSignLink())).toContain("em Ipueira?");

  await user.click(screen.getByRole("button", { name: "Patos PB" }));

  expect(screen.getByRole("heading", { name: "Patos PB" })).toBeInTheDocument();
  expect(getMessage(getSignLink())).toBe("Olá! Vim pelo site. Onde encontro a bolacha em Patos?");
  expect(screen.getByRole("button", { name: "Patos PB" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("button", { name: "Ipueira RN" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
});

it("tem no mapa todas as cidades da lista, e tocar nelas muda a placa", async () => {
  const user = userEvent.setup();
  const { container } = render(<App />);

  for (const { id, name, state } of CITIES) {
    await user.click(container.querySelector(`[data-city="${id}"]`)!);
    expect(screen.getByRole("heading", { name: `${name} ${state}` })).toBeInTheDocument();
  }
});

it("abre e fecha a lista de cidades", async () => {
  const user = userEvent.setup();
  render(<App />);

  const toggle = screen.getByRole("button", { name: "Ver todas as cidades" });
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  await user.click(toggle);
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  expect(toggle).toHaveAccessibleName("Esconder as cidades");
});

it("troca o tema e lembra na próxima visita", async () => {
  const user = userEvent.setup();
  render(<App />);

  await user.click(screen.getByRole("button", { name: "Usar tema escuro" }));
  expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  expect(localStorage.getItem("theme")).toBe("dark");

  await user.click(screen.getByRole("button", { name: "Usar tema claro" }));
  expect(localStorage.getItem("theme")).toBe("light");
});

it("abre o menu do celular e fecha ao escolher uma seção, com Esc ou tocando fora", async () => {
  const user = userEvent.setup();
  render(<App />);
  const button = screen.getByRole("button", { name: "Abrir menu" });
  const menu = within(screen.getByRole("navigation", { name: "Principal" }));

  await user.click(button);
  expect(button).toHaveAttribute("aria-expanded", "true");
  await user.click(menu.getByRole("link", { name: "Revenda" }));
  expect(button).toHaveAttribute("aria-expanded", "false");

  await user.click(button);
  await user.tab({ shift: true });
  await user.tab({ shift: true });
  expect(menu.getByRole("link", { name: "Contato" })).toHaveFocus();
  await user.keyboard("{Escape}");
  expect(button).toHaveAttribute("aria-expanded", "false");
  expect(button).toHaveFocus();

  await user.click(button);
  await user.click(screen.getByRole("main"));
  expect(button).toHaveAttribute("aria-expanded", "false");
});
