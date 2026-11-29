import { useEffect, useRef } from 'react';
import { createBuildingScene } from "../core/webgl/createBuildingScene";
import WebGLRenderer from "../core/webgl/webGLRenderer";

interface PropsType {
  width: number;
  height: number;
}

function ReactMapWebglRender({ width, height }: PropsType) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let animationFrameId = 0;
    let cancelled = false;

    async function run(canvas: HTMLCanvasElement) {
      const { scene, camera } = await createBuildingScene();
      if (cancelled) return;

      const renderer = new WebGLRenderer(canvas, scene, camera);
      function renderFrame() {
        renderer.draw();
        animationFrameId = requestAnimationFrame(renderFrame);
      }
      renderFrame();
    }

    run(canvas);

    return () => {
      cancelled = true;
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas id="c" ref={canvasRef} width={width} height={height} />;
}

export default ReactMapWebglRender;
