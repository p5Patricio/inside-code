import { advance, Canvas, useThree } from '@react-three/fiber';
import { Component, createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useT } from '@/i18n/react';
import { c } from '@/i18n/text';
import { onRepaint, useTheme } from '@/theme/theme';
import { useSettle } from './motion';
import { WORLDS, type World, type WorldPalette } from './palette';

interface SceneInfo {
  world: World;
  colors: WorldPalette;
  /** True when the lanes run towards the viewer because the stage is tall. */
  turned: boolean;
}

const SceneContext = createContext<SceneInfo>({ world: 'blue', colors: WORLDS.light.blue, turned: false });
export const useSceneInfo = () => useContext(SceneContext);

export interface Bounds {
  center: [number, number, number];
  size: [number, number, number];
}

interface StageProps {
  world: World;
  bounds: Bounds;
  /** Direction from the scene to the camera. */
  view?: [number, number, number];
  /** Text alternative: what the scene shows right now. */
  label: string;
  /** Rotates the scene a quarter turn when the stage is taller than wide. */
  turnWhenTall?: boolean;
  /** Moves the scene on screen, as a fraction of the stage: [right, down]. */
  shift?: [number, number];
  className?: string;
  /** Studio lighting for metal, glass and circuit boards. */
  studio?: boolean;
  children: ReactNode;
}

const DEFAULT_VIEW: [number, number, number] = [-0.32, 0.82, 1];

export function Stage({ world, bounds, view = DEFAULT_VIEW, label, turnWhenTall = false, shift = [0, 0], className = '', studio = false, children }: StageProps) {
  const [supported, setSupported] = useState<boolean | null>(null);
  useEffect(() => setSupported(canUseWebGL()), []);

  return (
    <div className={`stage ${className}`} role="img" aria-label={label}>
      {supported === false && <StageFallback />}
      {supported && (
        <StageBoundary>
          <Canvas
            aria-hidden="true"
            shadows="percentage"
            frameloop="demand"
            dpr={[1, 1.75]}
            camera={{ fov: 18, near: 1, far: 200 }}
            gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1 }}
          >
            <SceneRoot world={world} bounds={bounds} view={view} turnWhenTall={turnWhenTall} shift={shift} studio={studio}>
              {children}
            </SceneRoot>
          </Canvas>
        </StageBoundary>
      )}
    </div>
  );
}

function SceneRoot({ world, bounds, view, turnWhenTall, shift, studio, children }: Required<Omit<StageProps, 'label' | 'className'>>) {
  const size = useThree((s) => s.size);
  const turned = turnWhenTall && size.width / size.height < 1;
  const theme = useTheme();
  const colors = WORLDS[theme][world];
  const info = useMemo(() => ({ world, colors, turned }), [world, colors, turned]);
  const [w, h, d] = bounds.size;
  const reach = Math.max(w, d) / 2 + 1.5;
  const ground = theme === 'dark' ? '#1b3f94' : world === 'blue' ? '#2a6cff' : '#dfeaff';

  return (
    <SceneContext.Provider value={info}>
      <FitCamera bounds={bounds} view={view} turned={turned} shift={shift} />
      <SoftEnvironment intensity={studio ? 0.85 : 0.34} />
      <ManualRepaint />
      <hemisphereLight args={['#ffffff', ground, world === 'blue' ? 0.55 : 0.75]} />
      <directionalLight
        castShadow
        intensity={studio ? 2.2 : 3}
        position={[-reach * 0.55, h + reach * 1.3, reach * 0.75]}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={5}
      >
        <orthographicCamera attach="shadow-camera" args={[-reach, reach, reach, -reach, 0.1, reach * 5]} />
      </directionalLight>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.002} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <shadowMaterial color={colors.shadow} opacity={colors.shadowOpacity} />
      </mesh>
      <group rotation-y={turned ? -Math.PI / 2 : 0}>{children}</group>
    </SceneContext.Provider>
  );
}

/** Places the camera at the exact distance where the bounds fill the stage, and travels there when they change. */
function FitCamera({ bounds, view, turned, shift }: { bounds: Bounds; view: [number, number, number]; turned: boolean; shift: [number, number] }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const pose = useRef<{ now: Pose; goal: Pose } | null>(null);
  const lastSize = useRef(size);
  const key = [...bounds.center, ...bounds.size, ...view, ...shift].join();

  useLayoutEffect(() => {
    const spin = new THREE.Matrix4().makeRotationY(turned ? -Math.PI / 2 : 0);
    const center = new THREE.Vector3(...bounds.center).applyMatrix4(spin);
    // A turned lane is long and narrow: look from higher so it reads as a column.
    const direction = new THREE.Vector3(...(turned ? [-0.12, 1.5, 1] as const : view)).normalize();
    const forward = direction.clone().negate();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
    const up = new THREE.Vector3().crossVectors(right, forward);

    const tanY = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const tanX = tanY * (size.width / size.height);
    let distance = 0;
    for (const sx of [-0.5, 0.5]) for (const sy of [-0.5, 0.5]) for (const sz of [-0.5, 0.5]) {
      const corner = new THREE.Vector3(bounds.size[0] * sx, bounds.size[1] * sy, bounds.size[2] * sz).applyMatrix4(spin);
      const depth = corner.dot(direction);
      distance = Math.max(distance, Math.abs(corner.dot(right)) / tanX + depth, Math.abs(corner.dot(up)) / tanY + depth);
    }

    const goal: Pose = { center, position: center.clone().addScaledVector(direction, distance * 1.03) };
    // A resize is not a camera move: it lands at once.
    if (!pose.current || lastSize.current !== size) pose.current = { now: { center: goal.center.clone(), position: goal.position.clone() }, goal };
    else pose.current.goal = goal;
    lastSize.current = size;
    aim(camera, pose.current.now);
    camera.aspect = size.width / size.height;
    if (shift[0] || shift[1]) {
      camera.setViewOffset(size.width, size.height, -shift[0] * size.width, -shift[1] * size.height, size.width, size.height);
    } else {
      camera.clearViewOffset();
    }
    camera.updateProjectionMatrix();
    invalidate();
    // `key` stands for the array props, which change identity on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera, size, turned, key, invalidate]);

  useSettle((dt, jump) => {
    if (!pose.current) return false;
    const { now, goal } = pose.current;
    const k = jump ? 1 : 1 - Math.exp(-4 * dt);
    now.center.lerp(goal.center, k);
    now.position.lerp(goal.position, k);
    const moving = now.position.distanceTo(goal.position) > 0.004;
    if (!moving) {
      now.center.copy(goal.center);
      now.position.copy(goal.position);
    }
    aim(camera, now);
    return moving;
  }, [key]);

  return null;
}

interface Pose {
  center: THREE.Vector3;
  position: THREE.Vector3;
}

function aim(camera: THREE.Camera, { center, position }: Pose) {
  camera.position.copy(position);
  camera.up.set(0, 1, 0);
  camera.lookAt(center);
}

/** Lets a theme change redraw the scene while the browser holds animation frames. */
function ManualRepaint() {
  const get = useThree((s) => s.get);
  useEffect(() => onRepaint(() => advance(performance.now(), true, get())), [get]);
  return null;
}

function SoftEnvironment({ intensity }: { intensity: number }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const generator = new THREE.PMREMGenerator(gl);
    const target = generator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = target.texture;
    scene.environmentIntensity = intensity;
    return () => {
      scene.environment = null;
      target.dispose();
      generator.dispose();
    };
  }, [gl, scene, intensity]);
  return null;
}

function canUseWebGL() {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'));
  } catch {
    return false;
  }
}

function StageFallback() {
  const t = useT();
  return <p className="stage__fallback">{t(c('Tu navegador no puede mostrar la escena 3D. Los controles y las explicaciones siguen funcionando.', 'Your browser cannot show the 3D scene. The controls and explanations still work.'))}</p>;
}

class StageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <StageFallback /> : this.props.children;
  }
}
