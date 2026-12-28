import { Footer } from "@/components/Footer/Footer";
import { Header } from "@/components/Header/Header";
import { useHashScroll } from "@/hooks/useHashScroll";
import { useReveal } from "@/hooks/useReveal";
import { Home } from "@/pages/Home/Home";

export function App() {
  useHashScroll();
  useReveal();

  return (
    <>
      <a className="skip-link" href="#conteudo">
        Ir para o conteúdo
      </a>
      <Header />
      <main id="conteudo">
        <Home />
      </main>
      <Footer />
    </>
  );
}
