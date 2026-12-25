import * as THREE from 'three';

export const SPHERE_RADIUS = 1;
/** Half edge of the cube with the same volume as the unit sphere. */
export const CUBE_HALF = Math.cbrt((4 / 3) * Math.PI) / 2;
/** Half edge of a hole that takes the cube and rejects the sphere. */
export const HOLE_HALF = CUBE_HALF * 1.07;

/** Unit sphere with a morph target that turns it into a rounded cube. */
export function createPieceGeometry(segments = 22): THREE.BufferGeometry {
  const box = new THREE.BoxGeometry(2, 2, 2, segments, segments, segments);
  const source = box.attributes.position as THREE.BufferAttribute;
  const count = source.count;
  const sphere = new Float32Array(count * 3);
  const cube = new Float32Array(count * 3);
  const cubeNormals = new Float32Array(count * 3);
  const radius = 0.13;
  const inner = CUBE_HALF - radius;
  const p = new THREE.Vector3();
  const core = new THREE.Vector3();
  const n = new THREE.Vector3();

  for (let i = 0; i < count; i++) {
    p.fromBufferAttribute(source, i);
    n.copy(p).normalize();
    n.toArray(sphere, i * 3);

    p.multiplyScalar(CUBE_HALF);
    core.copy(p).clampScalar(-inner, inner);
    n.copy(p).sub(core).normalize();
    n.toArray(cubeNormals, i * 3);
    core.addScaledVector(n, radius).toArray(cube, i * 3);
  }

  box.setAttribute('position', new THREE.BufferAttribute(sphere, 3));
  box.setAttribute('normal', new THREE.BufferAttribute(sphere.slice(), 3));
  box.morphAttributes.position = [new THREE.BufferAttribute(cube, 3)];
  box.morphAttributes.normal = [new THREE.BufferAttribute(cubeNormals, 3)];
  box.computeBoundingSphere();
  return box;
}

let shared: THREE.BufferGeometry | undefined;
export const pieceGeometry = () => (shared ??= createPieceGeometry());

const YELLOW = new THREE.Color('#ffc400');
const CYAN = new THREE.Color('#12d9f5');

export function shapePiece(mesh: THREE.Mesh, form: number) {
  if (!mesh.morphTargetInfluences) mesh.updateMorphTargets();
  mesh.morphTargetInfluences![0] = form;
  const material = mesh.material as THREE.MeshStandardMaterial;
  material.color.lerpColors(YELLOW, CYAN, form);
  // A touch of self-light keeps the piece as saturated as its colour in the text.
  material.emissive.copy(material.color);
  material.emissiveIntensity = 0.16;
}
