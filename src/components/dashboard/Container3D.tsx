"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Box, ChevronLeft, ChevronRight, Minus, Plus, RotateCcw } from "lucide-react";

export interface Container3DData {
  containerNumber: string;
  type: string;
  status: string;
  utilizationPct: number;
  cargoDescription?: string;
  destinationPort?: string;
}

interface Props {
  container: Container3DData;
  onPrev: () => void;
  onNext: () => void;
}

function makeLabelTexture(text: string, sub: string, bg: string, fg: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle corrugation ribs
  ctx.fillStyle = "rgba(0,0,0,0.06)";
  for (let x = 0; x < canvas.width; x += 20) {
    ctx.fillRect(x, 12, 8, canvas.height - 24);
  }

  // Brand badge
  ctx.fillStyle = fg;
  ctx.font = "bold 28px Inter, Arial, sans-serif";
  ctx.fillText("SpiceMonk", 28, 60);

  // Container Number
  ctx.font = "bold 46px Inter, Arial, sans-serif";
  ctx.fillText(text, 28, 165);

  ctx.font = "500 22px Inter, Arial, sans-serif";
  ctx.globalAlpha = 0.85;
  ctx.fillText(sub, 28, 210);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function Container3D({ container, onPrev, onNext }: Props) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ rotY: -0.45, rotX: 0.16, zoom: 7.4, dragging: false, lastX: 0, lastY: 0 });
  const [, forceTick] = useState(0);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const width = el.clientWidth || 560;
    const height = el.clientHeight || 300;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 1.3, stateRef.current.zoom);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.innerHTML = "";
    el.appendChild(renderer.domElement);

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(6, 10, 7);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xffd4bd, 0.5);
    fillLight.position.set(-6, 4, -5);
    scene.add(fillLight);

    const group = new THREE.Group();
    scene.add(group);

    // Bottom Intermodal Flatbed Chassis
    const chassisMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.6, metalness: 0.5 });
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.18, 1.65), chassisMat);
    chassis.position.y = -0.92;
    group.add(chassis);

    // Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.14, 16);
    wheelGeo.rotateX(Math.PI / 2);
    const wheelPositions = [
      [-1.7, -1.12, 0.72],
      [-1.7, -1.12, -0.72],
      [-1.3, -1.12, 0.72],
      [-1.3, -1.12, -0.72],
      [1.3, -1.12, 0.72],
      [1.3, -1.12, -0.72],
      [1.7, -1.12, 0.72],
      [1.7, -1.12, -0.72],
    ];
    for (const [x, y, z] of wheelPositions) {
      const w = new THREE.Mesh(wheelGeo, chassisMat);
      w.position.set(x, y, z);
      group.add(w);
    }

    // Bottom Orange Container (active container)
    const orangeTex = makeLabelTexture(
      container.containerNumber,
      `${container.type}  •  ${container.utilizationPct}% Utilized`,
      "#7c4d2b",
      "#ffffff"
    );
    const orangeSideMat = new THREE.MeshStandardMaterial({ map: orangeTex, roughness: 0.45, metalness: 0.15 });
    const orangePlainMat = new THREE.MeshStandardMaterial({ color: 0xe64f00, roughness: 0.5, metalness: 0.2 });
    const bottomBox = new THREE.Mesh(new THREE.BoxGeometry(4.1, 1.15, 1.5), [
      orangePlainMat,
      orangePlainMat,
      orangePlainMat,
      orangePlainMat,
      orangeSideMat,
      orangeSideMat,
    ]);
    bottomBox.position.y = -0.25;
    group.add(bottomBox);

    // Top Light-Grey Stacked Container
    const greyTex = makeLabelTexture(
      container.destinationPort || "EXPORT HUB",
      container.status.replaceAll("_", " "),
      "#d4d7dc",
      "#374151"
    );
    const greySideMat = new THREE.MeshStandardMaterial({ map: greyTex, roughness: 0.55, metalness: 0.15 });
    const greyPlainMat = new THREE.MeshStandardMaterial({ color: 0xc5c9d0, roughness: 0.6, metalness: 0.15 });
    const topBox = new THREE.Mesh(new THREE.BoxGeometry(4.1, 1.05, 1.5), [
      greyPlainMat,
      greyPlainMat,
      greyPlainMat,
      greyPlainMat,
      greySideMat,
      greySideMat,
    ]);
    topBox.position.y = 0.87;
    group.add(topBox);

    // Pointer interaction
    const onDown = (e: PointerEvent) => {
      stateRef.current.dragging = true;
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!stateRef.current.dragging) return;
      const dx = e.clientX - stateRef.current.lastX;
      const dy = e.clientY - stateRef.current.lastY;
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastY = e.clientY;
      stateRef.current.rotY += dx * 0.008;
      stateRef.current.rotX = Math.max(-0.25, Math.min(0.65, stateRef.current.rotX + dy * 0.006));
    };
    const onUp = () => {
      stateRef.current.dragging = false;
    };
    const dom = renderer.domElement;
    dom.style.cursor = "grab";
    dom.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!stateRef.current.dragging) {
        stateRef.current.rotY += 0.0018;
      }
      group.rotation.y = stateRef.current.rotY;
      group.rotation.x = stateRef.current.rotX;
      camera.position.z = stateRef.current.zoom;
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const w = el.clientWidth || 560;
      const h = el.clientHeight || 300;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      dom.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, [container]);

  const zoomIn = () => {
    stateRef.current.zoom = Math.max(4.6, stateRef.current.zoom - 0.6);
    forceTick((n) => n + 1);
  };
  const zoomOut = () => {
    stateRef.current.zoom = Math.min(10.5, stateRef.current.zoom + 0.6);
    forceTick((n) => n + 1);
  };
  const reset = () => {
    stateRef.current.rotY = -0.45;
    stateRef.current.rotX = 0.16;
    stateRef.current.zoom = 7.4;
    forceTick((n) => n + 1);
  };

  return (
    <div className="relative flex h-full flex-col">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-muted)]">
          <Box className="h-4 w-4 text-[#7c4d2b]" />
          Container Visual
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1 text-xs font-medium text-[var(--text)]">
          3D View
        </span>
      </div>

      <div ref={mountRef} className="my-2 h-[270px] w-full sm:h-[300px]" />

      <div className="flex items-center justify-between border-t border-[var(--border)] pt-3">
        <div className="flex items-center gap-1.5">
          <button
            onClick={zoomOut}
            aria-label="Zoom out"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-muted)] hover:text-[var(--text)]"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={zoomIn}
            aria-label="Zoom in"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-muted)] hover:text-[var(--text)]"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
          >
            <RotateCcw className="h-3 w-3" />
            Reset View
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={onPrev}
            aria-label="Previous container"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-muted)] hover:border-[#7c4d2b]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={onNext}
            aria-label="Next container"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-muted)] hover:border-[#7c4d2b]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
