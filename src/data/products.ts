import darkLarge from "@/assets/images/dark-1400.webp";
import dark from "@/assets/images/dark-700.webp";
import milkLarge from "@/assets/images/milk-1400.webp";
import milk from "@/assets/images/milk-700.webp";
import mixedLarge from "@/assets/images/mixed-1400.webp";
import mixed from "@/assets/images/mixed-700.webp";
import stickLarge from "@/assets/images/stick-1400.webp";
import stick from "@/assets/images/stick-700.webp";
import type { Product } from "@/types/product";

export const PRODUCTS: Product[] = [
  {
    id: "leite",
    name: "Bolacha de Leite",
    photo: milk,
    largePhoto: milkLarge,
    alt: "Bolachas de leite, redondas e douradas",
  },
  {
    id: "preta",
    name: "Bolacha Preta",
    photo: dark,
    largePhoto: darkLarge,
    alt: "Bolachas pretas, redondas e escuras",
  },
  {
    id: "mista",
    name: "Bolacha Mista",
    note: "Metade de leite, metade preta.",
    photo: mixed,
    largePhoto: mixedLarge,
    alt: "Bolachas pretas e de leite, alternadas",
  },
  {
    id: "palito",
    name: "Biscoito Palito",
    photo: stick,
    largePhoto: stickLarge,
    alt: "Biscoitos retangulares e finos, enfileirados",
  },
];

export const SWEETS =
  "Doce de leite, com goiaba ou com ameixa, doce de gergelim, tablete de leite e rapadura de leite, de coco ou de castanha.";
