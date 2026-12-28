import type { City, CityId } from "@/types/city";

export const HOME_CITY: CityId = "ipueira";

export const CITIES: City[] = [
  { id: "ipueira", name: "Ipueira", state: "RN" },
  { id: "caico", name: "Caicó", state: "RN" },
  { id: "sao-mamede", name: "São Mamede", state: "PB" },
  { id: "santa-luzia", name: "Santa Luzia", state: "PB" },
  { id: "jardim-de-piranhas", name: "Jardim de Piranhas", state: "RN" },
  { id: "timbauba-dos-batistas", name: "Timbaúba dos Batistas", state: "RN" },
  { id: "sao-joao-do-sabugi", name: "São João do Sabugi", state: "RN" },
  { id: "varzea", name: "Várzea", state: "PB" },
  { id: "sao-jose-de-espinharas", name: "São José de Espinharas", state: "PB" },
  { id: "natal", name: "Natal", state: "RN" },
  { id: "patos", name: "Patos", state: "PB" },
];

// Uma cidade para cada vila desenhada em road.svg, na ordem em que o carro passa.
// Para pôr outra, a estrada precisa ser redesenhada.
export const ROAD_STOPS: CityId[] = [
  "ipueira",
  "sao-joao-do-sabugi",
  "caico",
  "jardim-de-piranhas",
  "timbauba-dos-batistas",
  "sao-mamede",
  "santa-luzia",
  "patos",
  "natal",
];
