import { useEffect, useRef } from "react";
import poster from "@/assets/images/coffee-poster.webp";
import smallVideo from "@/assets/videos/coffee-720.mp4";
import video from "@/assets/videos/coffee.mp4";
import { useInView } from "@/hooks/useInView";
import { prefersReducedMotion } from "@/utils/media";
import styles from "./CoffeeVideo.module.css";

export function CoffeeVideo() {
  const player = useRef<HTMLVideoElement>(null);
  const isInView = useInView(player, 0.1);

  useEffect(() => {
    if (!isInView || prefersReducedMotion()) return;
    const element = player.current;
    element?.play().catch(() => {}); // sem permissão para tocar, fica a imagem de capa
    return () => element?.pause();
  }, [isInView]);

  return (
    <div className={styles.coffee}>
      <video
        ref={player}
        muted
        loop
        playsInline
        preload="none"
        poster={poster}
        aria-label="Bolachas pretas e de leite sobre a tábua, ao lado de uma xícara de café"
      >
        <source media="(max-width: 700px)" src={smallVideo} type="video/mp4" />
        <source src={video} type="video/mp4" />
      </video>
      <div className={styles.caption} data-reveal="">
        <h3>Café na mesa</h3>
        <p>Preta ou de leite, ela chega na melhor hora do dia.</p>
      </div>
    </div>
  );
}
