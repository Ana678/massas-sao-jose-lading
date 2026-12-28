export type SceneId = "knead" | "roll" | "cut" | "bake" | "pack";

/** Desenha a cena no instante t, em segundos. */
export type Pose = (t: number) => void;
