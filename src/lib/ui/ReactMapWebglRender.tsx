import React, { useEffect } from 'react'
import WebGLRenderer from "../core/webgl/webGLRenderer";
import GltfLoader from "../core/loader/gltfLoader";
import Scene from '../core/scene';
import Mesh from '../core/mesh';
import Object from '../core/object';
import { Vec3 } from '../core/math/vec3';
import Material from '../core/Material';

interface PropsType {
  width: number;
  height: number;
}

function ReactMapWebglRender(props: PropsType) {

  useEffect(() => {
    let animationFrameId = 0;

    async function run() {

      let gltfLoader = new GltfLoader();
      let model = await gltfLoader.loadModel("/gltf/city-commercial/low-detail-building-a.glb");

      let scene:Scene = new Scene();
      let mesh:Mesh = new Mesh("gltf", model);
      let material:Material = new Material(model, new Vec3([0.8, 0.8, 0.8]));
      let building:Object = new Object(mesh, material);
      building.localPosition = new Vec3([0, 0, 0]);
      building.localRotation = new Vec3([0, 0, 0]);
      building.scale = new Vec3([1.5, 1.5, 1.5]);

      const ground = new Object(new Mesh("plane"), new Material(undefined, new Vec3([0.65, 0.65, 0.65])));
      // The building base sits at y = 0. Scale the 10 × 10 plane to 3 × 3.
      ground.scale = new Vec3([0.3, 1, 0.3]);
      scene.add(ground);
      scene.add(building);

      function reqeust() {
        webgl.draw();
        animationFrameId = requestAnimationFrame(reqeust);
      }

      let webgl: WebGLRenderer;
      let canvas:HTMLCanvasElement | null = document.querySelector("#c");
      if (canvas) {
        canvas.width = props.width;
        canvas.height = props.height;
        webgl = new WebGLRenderer(canvas, scene);
        reqeust();
      }

    }

    run();

    return () => cancelAnimationFrame(animationFrameId);
  }, [props.height, props.width])

  return (
    <canvas id="c"/>
  );
}

export default ReactMapWebglRender;
