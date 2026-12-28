export const prefersReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export const isSmallScreen = () => matchMedia("(max-width: 860px)").matches;
