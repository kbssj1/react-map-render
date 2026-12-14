import type Mesh from "../mesh";
import type { Vec3 } from "../math/vec3";

const EPSILON = 0.0001;

// Return the largest connected, upward-facing patch at the selected local height.
export function extractRoofFloor(mesh: Mesh, height: number): Vec3[] {
  const faces: { vertices: Vec3[]; area: number; edges: string[] }[] = [];
  const facesByEdge = new Map<string, number[]>();
  const vertexKey = ({ x, z }: Vec3) =>
    `${Math.round(x / EPSILON)},${Math.round(z / EPSILON)}`;

  for (let i = 0; i < mesh.indices.length; i += 3) {
    const [a, b, c] = mesh.indices.slice(i, i + 3).map(index => mesh.positions[index]);
    if (!a || !b || !c) continue;
    const vertices = [a, b, c];
    if (vertices.some(vertex => Math.abs(vertex.y - height) > EPSILON)) continue;

    const area = ((b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z)) / 2;
    if (area <= 0) continue;

    // Match edges by position: GLB can split vertices at UV or normal seams.
    const keys = vertices.map(vertexKey);
    const edges = keys.map((key, j) => [key, keys[(j + 1) % 3]].sort().join("|"));
    for (const edge of edges) {
      const neighbors = facesByEdge.get(edge) ?? [];
      neighbors.push(faces.length);
      facesByEdge.set(edge, neighbors);
    }
    faces.push({ vertices, area, edges });
  }

  const visited = new Set<number>();
  let largestArea = 0;
  let roofFloor: Vec3[] = [];
  for (let i = 0; i < faces.length; i++) {
    if (visited.has(i)) continue;
    const queue = [i];
    visited.add(i);
    let area = 0;
    const vertices: Vec3[] = [];
    for (let j = 0; j < queue.length; j++) {
      const face = faces[queue[j]];
      area += face.area;
      vertices.push(...face.vertices);
      for (const edge of face.edges) {
        for (const neighbor of facesByEdge.get(edge) ?? []) {
          if (visited.has(neighbor)) continue;
          visited.add(neighbor);
          queue.push(neighbor);
        }
      }
    }
    if (area > largestArea) {
      largestArea = area;
      roofFloor = vertices;
    }
  }
  return roofFloor;
}
