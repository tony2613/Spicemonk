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

function makeDecalTexture(
  brand: string,
  title: string,
  subtitle: string,
  color: string,
  accentColor: string
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Accent bar
  ctx.fillStyle = accentColor;
  ctx.fillRect(68, 76, 10, 56);

  // Brand
  ctx.fillStyle = color;
  ctx.font = "700 44px Inter, system-ui, Arial, sans-serif";
  ctx.fillText(brand, 94, 120);

  // Container ID / Destination
  ctx.font = "800 88px Inter, system-ui, Arial, sans-serif";
  ctx.fillText(title, 68, 305);

  // Subtitle
  ctx.globalAlpha = 0.88;
  ctx.font = "600 36px Inter, system-ui, Arial, sans-serif";
  ctx.fillText(subtitle, 68, 372);

  // ISO badge bottom-right
  ctx.globalAlpha = 0.7;
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.strokeRect(820, 74, 136, 60);
  ctx.font = "700 30px Inter, system-ui, Arial, sans-serif";
  ctx.fillText("ISO 6346", 834, 115);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function buildContainerMesh(
  length: number,
  height: number,
  width: number,
  bodyColor: number,
  frameColor: number,
  accentColor: number,
  decalTex: THREE.CanvasTexture
) {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.42,
    metalness: 0.38,
  });
  const frameMat = new THREE.MeshStandardMaterial({
    color: frameColor,
    roughness: 0.36,
    metalness: 0.55,
  });
  const cornerMat = new THREE.MeshStandardMaterial({
    color: 0x1a1a1a,
    roughness: 0.45,
    metalness: 0.75,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.4,
    metalness: 0.3,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xd4d4d8,
    roughness: 0.22,
    metalness: 0.88,
  });

  // Core box
  const core = new THREE.Mesh(
    new THREE.BoxGeometry(length - 0.14, height - 0.14, width - 0.14),
    bodyMat
  );
  core.castShadow = true;
  core.receiveShadow = true;
  group.add(core);

  // Subtle top accent pinstripe
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(length - 0.1, 0.045, width - 0.02),
    accentMat
  );
  stripe.position.y = height / 2 - 0.11;
  group.add(stripe);

  // True 3D corrugated vertical ribs on front & back walls
  const ribCount = 26;
  const ribGeo = new THREE.BoxGeometry(0.06, height - 0.22, 0.045);
  const startX = -length / 2 + 0.28;
  const stepX = (length - 0.56) / (ribCount - 1);
  for (let i = 0; i < ribCount; i++) {
    const x = startX + i * stepX;
    const frontRib = new THREE.Mesh(ribGeo, bodyMat);
    frontRib.position.set(x, 0, width / 2 - 0.055);
    frontRib.castShadow = true;
    frontRib.receiveShadow = true;
    group.add(frontRib);

    const backRib = new THREE.Mesh(ribGeo, bodyMat);
    backRib.position.set(x, 0, -width / 2 + 0.055);
    backRib.receiveShadow = true;
    group.add(backRib);
  }

  // Side frame rails (top & bottom horizontal beams)
  const railH = new THREE.BoxGeometry(length, 0.09, 0.09);
  const sideY = [height / 2 - 0.045, -height / 2 + 0.045];
  const sideZ = [width / 2 - 0.045, -width / 2 + 0.045];
  for (const y of sideY) {
    for (const z of sideZ) {
      const rail = new THREE.Mesh(railH, frameMat);
      rail.position.set(0, y, z);
      rail.castShadow = true;
      group.add(rail);
    }
  }

  // End frame rails (widthwise)
  const railW = new THREE.BoxGeometry(0.09, 0.09, width);
  const sideX = [length / 2 - 0.045, -length / 2 + 0.045];
  for (const y of sideY) {
    for (const x of sideX) {
      const rail = new THREE.Mesh(railW, frameMat);
      rail.position.set(x, y, 0);
      group.add(rail);
    }
  }

  // Vertical corner posts
  const postGeo = new THREE.BoxGeometry(0.11, height, 0.11);
  for (const x of sideX) {
    for (const z of sideZ) {
      const post = new THREE.Mesh(postGeo, frameMat);
      post.position.set(x, 0, z);
      post.castShadow = true;
      group.add(post);
    }
  }

  // ISO Corner Castings (8 twist-lock blocks)
  const castGeo = new THREE.BoxGeometry(0.15, 0.13, 0.15);
  for (const x of sideX) {
    for (const y of sideY) {
      for (const z of sideZ) {
        const block = new THREE.Mesh(castGeo, cornerMat);
        block.position.set(x, y, z);
        group.add(block);
      }
    }
  }

  // Right-end double cargo doors with vertical chrome locking bars
  const doorPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, height - 0.2, width - 0.2),
    frameMat
  );
  doorPanel.position.set(length / 2 - 0.06, 0, 0);
  group.add(doorPanel);

  // Center door seam
  const seam = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, height - 0.22, 0.025),
    cornerMat
  );
  seam.position.set(length / 2 - 0.05, 0, 0);
  group.add(seam);

  // 4 chrome locking rods
  const barGeo = new THREE.CylinderGeometry(0.018, 0.018, height - 0.28, 8);
  for (const z of [-0.46, -0.18, 0.18, 0.46]) {
    const bar = new THREE.Mesh(barGeo, chromeMat);
    bar.position.set(length / 2 - 0.015, 0, z);
    group.add(bar);
  }

  // Crisp transparent decal overlay on front and back panels
  const decalMat = new THREE.MeshBasicMaterial({
    map: decalTex,
    transparent: true,
    depthWrite: false,
  });
  const decalGeo = new THREE.PlaneGeometry(length - 0.5, height - 0.26);
  const frontDecal = new THREE.Mesh(decalGeo, decalMat);
  frontDecal.position.set(0, 0, width / 2 - 0.025);
  group.add(frontDecal);

  const backDecal = new THREE.Mesh(decalGeo, decalMat);
  backDecal.rotation.y = Math.PI;
  backDecal.position.set(0, 0, -width / 2 + 0.025);
  group.add(backDecal);

  return group;
}

export function Container3D({ container, onPrev, onNext }: Props) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    rotY: -0.58,
    rotX: 0.2,
    zoom: 7.1,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });
  const [, forceTick] = useState(0);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const width = el.clientWidth || 600;
    const height = el.clientHeight || 320;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 1.35, stateRef.current.zoom);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    el.innerHTML = "";
    el.appendChild(renderer.domElement);

    // Studio 3-point lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0x3b332c, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff8f0, 1.9);
    keyLight.position.set(6, 9, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 25;
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.radius = 4;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7cc49b, 0.45);
    rimLight.position.set(-7, 4, -5);
    scene.add(rimLight);

    const root = new THREE.Group();
    root.position.y = -0.15;
    scene.add(root);

    // Shadow-receiving ground plane
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.ShadowMaterial({ opacity: 0.28 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1.36;
    ground.receiveShadow = true;
    root.add(ground);

    // Rail tracks underneath chassis
    const railMat = new THREE.MeshStandardMaterial({
      color: 0x52525b,
      roughness: 0.4,
      metalness: 0.8,
    });
    for (const z of [-0.58, 0.58]) {
      const track = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.05, 0.06), railMat);
      track.position.set(0, -1.33, z);
      track.receiveShadow = true;
      root.add(track);
    }

    // Intermodal flatbed railcar chassis
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0x1c1c1e,
      roughness: 0.45,
      metalness: 0.65,
    });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(4.85, 0.14, 1.56), steelMat);
    deck.position.y = -0.92;
    deck.castShadow = true;
    deck.receiveShadow = true;
    root.add(deck);

    // Side structural I-beams
    for (const z of [-0.8, 0.8]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(5.05, 0.18, 0.08), steelMat);
      beam.position.set(0, -0.92, z);
      beam.castShadow = true;
      root.add(beam);
    }

    // Bogie frames & steel wheels
    const wheelGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.09, 24);
    wheelGeo.rotateX(Math.PI / 2);
    const hubMat = new THREE.MeshStandardMaterial({
      color: 0x3f3f46,
      roughness: 0.35,
      metalness: 0.85,
    });

    for (const bx of [-1.62, 1.62]) {
      const bogie = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.12, 1.38), steelMat);
      bogie.position.set(bx, -1.12, 0);
      bogie.castShadow = true;
      root.add(bogie);

      for (const ox of [-0.34, 0.34]) {
        const axle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.045, 0.045, 1.32, 10),
          hubMat
        );
        axle.rotation.x = Math.PI / 2;
        axle.position.set(bx + ox, -1.13, 0);
        root.add(axle);

        for (const wz of [-0.58, 0.58]) {
          const wheel = new THREE.Mesh(wheelGeo, hubMat);
          wheel.position.set(bx + ox, -1.13, wz);
          wheel.castShadow = true;
          root.add(wheel);
        }
      }
    }

    // Bottom Spice Brown container
    const bottomTex = makeDecalTexture(
      "SpiceMonk",
      container.containerNumber,
      `${container.type}  •  ${container.utilizationPct}% Utilized`,
      "#f5f5f4",
      "#3f8f65"
    );
    const bottomContainer = buildContainerMesh(
      4.25,
      1.18,
      1.52,
      0x7c4d2b, // Rich spice brown
      0x633c20, // Darker brown frame
      0x2f6f4e, // Subtle forest green stripe
      bottomTex
    );
    bottomContainer.position.y = -0.25;
    root.add(bottomContainer);

    // Top Matte Warm-White / Light-Grey container
    const topTex = makeDecalTexture(
      "SpiceMonk",
      container.destinationPort || "EXPORT HUB",
      container.status.replaceAll("_", " "),
      "#18181b",
      "#7c4d2b"
    );
    const topContainer = buildContainerMesh(
      4.25,
      1.08,
      1.52,
      0xe4e2dd, // Matte off-white steel
      0xcbc7bf, // Warm grey frame
      0x7c4d2b, // Subtle spice brown stripe
      topTex
    );
    topContainer.position.y = 0.88;
    root.add(topContainer);

    // Interactions (drag to orbit, scroll to zoom)
    const dom = renderer.domElement;
    dom.style.cursor = "grab";

    const onDown = (e: PointerEvent) => {
      stateRef.current.dragging = true;
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastY = e.clientY;
      dom.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      if (!stateRef.current.dragging) return;
      const dx = e.clientX - stateRef.current.lastX;
      const dy = e.clientY - stateRef.current.lastY;
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastY = e.clientY;
      stateRef.current.rotY += dx * 0.008;
      stateRef.current.rotX = Math.max(-0.18, Math.min(0.62, stateRef.current.rotX + dy * 0.006));
    };
    const onUp = () => {
      stateRef.current.dragging = false;
      dom.style.cursor = "grab";
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      stateRef.current.zoom = Math.max(4.4, Math.min(10.5, stateRef.current.zoom + e.deltaY * 0.004));
    };

    dom.addEventListener("pointerdown", onDown);
    dom.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!stateRef.current.dragging) {
        stateRef.current.rotY += 0.0014;
      }
      root.rotation.y = stateRef.current.rotY;
      root.rotation.x = stateRef.current.rotX;
      camera.position.z = stateRef.current.zoom;
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const w = el.clientWidth || 600;
      const h = el.clientHeight || 320;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      dom.removeEventListener("pointerdown", onDown);
      dom.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, [container]);

  const zoomIn = () => {
    stateRef.current.zoom = Math.max(4.4, stateRef.current.zoom - 0.6);
    forceTick((n) => n + 1);
  };
  const zoomOut = () => {
    stateRef.current.zoom = Math.min(10.5, stateRef.current.zoom + 0.6);
    forceTick((n) => n + 1);
  };
  const reset = () => {
    stateRef.current.rotY = -0.58;
    stateRef.current.rotX = 0.2;
    stateRef.current.zoom = 7.1;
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
          Interactive 3D
        </span>
      </div>

      <div ref={mountRef} className="my-2 h-[290px] w-full sm:h-[320px]" />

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
