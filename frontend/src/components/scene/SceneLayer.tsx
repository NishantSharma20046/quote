"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import SceneErrorBoundary from "@/components/scene/SceneErrorBoundary";
import { useMediaQuery } from "@/hooks/useMediaQuery";

const SceneCanvas = dynamic(() => import("@/components/scene/SceneCanvas"), {
  ssr: false,
});

let webglSupport: boolean | undefined;

function hasWebGL(): boolean {
  if (webglSupport === undefined) {
    try {
      const context = document.createElement("canvas").getContext("webgl2");
      webglSupport = context !== null;
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webglSupport = false;
    }
  }
  return webglSupport;
}

const subscribeNever = () => () => {};

interface SceneLayerProps {
  successCount?: number;
}

function WideScene({ successCount }: Required<SceneLayerProps>) {
  const supported = useSyncExternalStore(subscribeNever, hasWebGL, () => false);
  if (!supported) return null;

  return (
    <SceneErrorBoundary>
      <SceneCanvas successCount={successCount} />
    </SceneErrorBoundary>
  );
}

export default function SceneLayer({ successCount = 0 }: SceneLayerProps) {
  const isWide = useMediaQuery("(min-width: 1024px)");
  return isWide ? <WideScene successCount={successCount} /> : null;
}
