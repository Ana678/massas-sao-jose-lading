/** Separa o miolo de um arquivo SVG, para colocar dentro de um <svg> do React. */
export const getSvgContent = (svg: string) => ({
  __html: svg.slice(svg.indexOf(">") + 1, svg.lastIndexOf("</svg>")),
});
