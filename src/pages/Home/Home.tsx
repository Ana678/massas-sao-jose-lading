import { Contact } from "./Contact";
import { Family } from "./Family";
import { Hero } from "./Hero";
import { Process } from "./Process";
import { Products } from "./Products";
import { Reseller } from "./Reseller";
import { Story } from "./Story";
import { WhereToFind } from "./WhereToFind";

export function Home() {
  return (
    <>
      <Hero />
      <Story />
      <Process />
      <Products />
      <Family />
      <WhereToFind />
      <Reseller />
      <Contact />
    </>
  );
}
