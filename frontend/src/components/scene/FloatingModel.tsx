"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { type RefObject, useMemo, useRef } from "react";
import { Box3, type Group, MathUtils, type Object3D, Vector3 } from "three";
import { clone as cloneScene } from "three/addons/utils/SkeletonUtils.js";

import { DESIGN_WINDOW, type Stage } from "@/components/scene/useStage";

export type Motion = "mascot" | "coin" | "bubble" | "clipboard";

export interface Pointer {
  x: number;
  y: number;
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FloatingModelProps {
  url: string;
  motion: Motion;
  box: Box;
  depth: number;
  phase?: number;
  pointer: RefObject<Pointer>;
  stage: RefObject<Stage | null>;
  tilt?: number;
  successCount?: number;
}

const COIN_SPEED = 0.7;
const PARALLAX_EASING = 4;
const GESTURE_SECONDS = 1.8;
const DRACO_PATH = "/draco/";

function prepare(source: Object3D) {
  const object = cloneScene(source);
  const box = new Box3().setFromObject(object);
  const dimensions = box.getSize(new Vector3());
  const offset = box.getCenter(new Vector3()).negate();
  return { object, offset, width: dimensions.x || 1, height: dimensions.y || 1 };
}

export default function FloatingModel({
  url,
  motion,
  box,
  depth,
  phase = 0,
  tilt = 0,
  pointer,
  stage,
  successCount = 0,
}: FloatingModelProps) {
  const { scene } = useGLTF(url, DRACO_PATH, false);
  const model = useMemo(() => prepare(scene), [scene]);

  const cos = Math.abs(Math.cos(tilt));
  const sin = Math.abs(Math.sin(tilt));
  const fit = Math.min(
    box.width / (model.width * cos + model.height * sin),
    box.height / (model.width * sin + model.height * cos),
  );
  const inward = box.x < DESIGN_WINDOW.width / 2 ? 1 : -1;

  const group = useRef<Group>(null);
  const parallax = useRef<Pointer>({ x: 0, y: 0 });
  const seenCount = useRef(successCount);
  const gestureStart = useRef(Number.NEGATIVE_INFINITY);

  useFrame(({ clock, size }, delta) => {
    const node = group.current;
    const place = stage.current;
    if (!node || !place) return;

    const time = clock.elapsedTime + phase;
    const ease = 1 - Math.exp(-PARALLAX_EASING * delta);
    const shift = parallax.current;
    shift.x = MathUtils.lerp(shift.x, pointer.current.x * depth, ease);
    shift.y = MathUtils.lerp(shift.y, pointer.current.y * depth, ease);

    let bob = 0;
    let stretch = 1;
    switch (motion) {
      case "mascot": {
        if (successCount > seenCount.current) gestureStart.current = clock.elapsedTime;
        seenCount.current = successCount;
        const breath = Math.sin(time * 1.8);
        bob = breath * 1.5;
        stretch = 1 + breath * 0.012;
        const elapsed = clock.elapsedTime - gestureStart.current;
        const strength =
          elapsed < GESTURE_SECONDS
            ? Math.exp(-2 * elapsed) * (1 - elapsed / GESTURE_SECONDS)
            : 0;
        const swing = strength ? Math.sin(elapsed * 11) * strength : 0;
        node.rotation.set(Math.abs(swing) * 0.2, inward * 0.2 + swing * 0.25, tilt + swing * 0.45);
        break;
      }
      case "coin": {
        bob = Math.sin(time * 1.4) * 4;
        const turn = time * COIN_SPEED;
        node.rotation.set(0.12, turn - 0.35 * Math.sin(2 * turn), tilt);
        break;
      }
      case "bubble":
        bob = Math.sin(time * 1.2) * 4;
        node.rotation.set(0, inward * 0.18 + Math.sin(time * 0.6) * 0.2, tilt + Math.sin(time * 0.9) * 0.06);
        break;
      case "clipboard":
        bob = Math.sin(time) * 3;
        node.rotation.set(Math.sin(time * 0.7) * 0.1, -0.2, tilt + Math.sin(time * 0.8) * 0.05);
        break;
    }

    const x = place.left + (box.x + shift.x) * place.scale;
    const y = place.top + (box.y - shift.y - bob) * place.scale;
    node.position.set(x - size.width / 2, size.height / 2 - y, 0);
    const scale = fit * place.scale;
    node.scale.set(scale, scale * stretch, scale);
    node.visible = true;
  });

  return (
    <group ref={group} visible={false}>
      <group position={model.offset}>
        <primitive object={model.object} />
      </group>
    </group>
  );
}
