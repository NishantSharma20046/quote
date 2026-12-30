"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useRef } from "react";

import FloatingModel, {
  type FloatingModelProps,
  type Pointer,
} from "@/components/scene/FloatingModel";
import SceneErrorBoundary from "@/components/scene/SceneErrorBoundary";
import { useStage } from "@/components/scene/useStage";

export interface SceneCanvasProps {
  successCount: number;
}

type Prop = Omit<FloatingModelProps, "pointer" | "stage" | "successCount"> & { id: string };

const MASCOT = "/models/handyman-mascot.glb";
const COIN = "/models/aed-coin.glb";
const BLUE_BUBBLE = "/models/quote-bubble-blue.glb";
const CORAL_BUBBLE = "/models/quote-bubble-coral.glb";
const CLIPBOARD = "/models/clipboard.glb";

const PROPS: readonly Prop[] = [
  { id: "mascot", url: MASCOT, motion: "mascot", box: { x: -80, y: 335, width: 142, height: 230 }, depth: 4 },
  { id: "coin-left", url: COIN, motion: "coin", box: { x: -96, y: 56, width: 84, height: 84 }, depth: 9, tilt: 0.24 },
  { id: "coin-right", url: COIN, motion: "coin", box: { x: 846, y: 64, width: 84, height: 84 }, depth: 9, tilt: -0.22, phase: 2 },
  { id: "bubble-blue", url: BLUE_BUBBLE, motion: "bubble", box: { x: -68, y: 165, width: 100, height: 88 }, depth: 7, tilt: 0.06, phase: 1 },
  { id: "bubble-coral", url: CORAL_BUBBLE, motion: "bubble", box: { x: 822, y: 186, width: 104, height: 92 }, depth: 7, tilt: -0.06, phase: 3 },
  { id: "clipboard", url: CLIPBOARD, motion: "clipboard", box: { x: 830, y: 347, width: 108, height: 132 }, depth: 5, tilt: -0.17 },
];

function useWindowPointer() {
  const pointer = useRef<Pointer>({ x: 0, y: 0 });

  useEffect(() => {
    function handleMouseMove(event: MouseEvent) {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = 1 - (event.clientY / window.innerHeight) * 2;
    }
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return pointer;
}

export default function SceneCanvas({ successCount }: SceneCanvasProps) {
  const pointer = useWindowPointer();
  const stage = useStage("app-window");

  return (
    <div
      aria-hidden="true"
      data-success-count={successCount}
      className="pointer-events-none fixed inset-0 z-20"
    >
      <Canvas
        orthographic
        flat
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 1000], zoom: 1, near: 1, far: 2000 }}
        style={{ pointerEvents: "none" }}
      >
        <ambientLight intensity={0.85} />
        <directionalLight position={[4, 6, 5]} intensity={1.9} color="#ffe2bd" />
        <directionalLight position={[-3, 1, 6]} intensity={0.7} color="#fff6e6" />
        <hemisphereLight args={["#eef5ff", "#fdece0", 0.95]} />
        {PROPS.map(({ id, ...prop }) => (
          <SceneErrorBoundary key={id}>
            <Suspense fallback={null}>
              <FloatingModel {...prop} pointer={pointer} stage={stage} successCount={successCount} />
            </Suspense>
          </SceneErrorBoundary>
        ))}
      </Canvas>
    </div>
  );
}
