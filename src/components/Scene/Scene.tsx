import { useEffect, useLayoutEffect, useRef } from "react";
import { useInView } from "@/hooks/useInView";
import { play } from "@/scenes/ticker";
import type { Pose, SceneId } from "@/types/scene";
import { prefersReducedMotion } from "@/utils/media";
import { DRAWINGS } from "./drawings";
import styles from "./Scene.module.css";

const FIRST_POSE = 0.7; // um instante em que as cinco cenas já estão no meio do gesto

export function Scene({ id }: { id: SceneId }) {
  const svg = useRef<SVGSVGElement>(null);
  const player = useRef<{ pose: Pose; time: number }>(null);
  const isInView = useInView(svg, 0.1);
  const { label, viewBox, content, createPose } = DRAWINGS[id];

  useLayoutEffect(() => {
    if (!svg.current) return;
    const pose = createPose(svg.current);
    pose(FIRST_POSE);
    player.current = { pose, time: FIRST_POSE };
  }, [createPose]);

  useEffect(() => {
    if (!isInView || !player.current || prefersReducedMotion()) return;
    return play(player.current);
  }, [isInView, createPose]);

  return (
    <svg
      ref={svg}
      className={styles.scene}
      viewBox={viewBox}
      role="img"
      aria-label={label}
      dangerouslySetInnerHTML={content}
    />
  );
}
