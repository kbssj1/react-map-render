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

    let cancelled = false;
    let renderer: WebGLRenderer | undefined;

    async function run(canvas: HTMLCanvasElement) {
      const { scene, camera } = await createBuildingScene();
      if (cancelled) return;

      renderer = new WebGLRenderer(canvas, scene, camera);
      renderer.start();
    }

    run(canvas);

    return () => {
      cancelled = true;
      renderer?.dispose();
    };
  }, []);

  return <canvas id="c" ref={canvasRef} width={width} height={height} />;
}

export default ReactMapWebglRender;
