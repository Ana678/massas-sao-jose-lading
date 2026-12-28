export type CityId =
  | "ipueira"
  | "caico"
  | "sao-mamede"
  | "santa-luzia"
  | "jardim-de-piranhas"
  | "timbauba-dos-batistas"
  | "sao-joao-do-sabugi"
  | "varzea"
  | "sao-jose-de-espinharas"
  | "natal"
  | "patos";

export interface City {
  id: CityId;
  name: string;
  state: "RN" | "PB";
}
