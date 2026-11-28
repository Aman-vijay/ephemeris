"use client";

import { Line, OrbitControls, Stars } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { BODIES, type BodyKey, type BodyPosition } from "@/lib/astro/sky";
import { signs } from "@/lib/site";

const RING_IN = 3.62;
const RING_OUT = 4.2;
const TAU = Math.PI * 2;

/** Ecliptic longitude -> point on the XZ plane, counter-clockwise seen from above. */
const onEcliptic = (lonDeg: number, r: number): [number, number, number] => {
  const a = (lonDeg * Math.PI) / 180;
  return [Math.cos(a) * r, 0, -Math.sin(a) * r];
};

const circle = (r: number, segments = 160) =>
  Array.from({ length: segments + 1 }, (_, i) =>
    onEcliptic((i / segments) * 360, r),
  );

const GLYPH_FONT =
  '88px "Apple Symbols","Segoe UI Symbol","Noto Sans Symbols","Noto Sans Symbols 2",sans-serif';

/** The page's own UI font, so canvas labels match the surrounding text. */
const uiFont = () =>
  typeof document === "undefined"
    ? "sans-serif"
    : getComputedStyle(document.body).fontFamily || "sans-serif";

type Label = { texture: THREE.CanvasTexture; aspect: number };

/**
 * Draw text into a canvas texture. Labels are sprites (plain three.js objects) rather than
 * drei <Html>, which mounts a separate React root per label and trips React 19's
 * "unmount a root while rendering" and removeChild errors.
 */
function makeLabel(
  text: string,
  opts: { size: number; color: string; weight?: number; bg?: string; family?: string },
): Label {
  const dpr = 2;
  const font = `${opts.weight ?? 500} ${opts.size * dpr}px ${opts.family ?? uiFont()}`;
  const probe = document.createElement("canvas").getContext("2d")!;
  probe.font = font;
  const padX = opts.bg ? opts.size * 0.8 * dpr : 4 * dpr;
  const padY = opts.bg ? opts.size * 0.55 * dpr : 4 * dpr;
  const w = Math.ceil(probe.measureText(text).width + padX * 2);
  const h = Math.ceil(opts.size * dpr * 1.25 + padY * 2);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  if (opts.bg) {
    ctx.fillStyle = opts.bg;
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, h * 0.28);
    ctx.fill();
  }
  ctx.font = font;
  ctx.fillStyle = opts.color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, w / 2, h / 2 + opts.size * 0.06 * dpr);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return { texture, aspect: w / h };
}

function useLabel(text: string, opts: Parameters<typeof makeLabel>[1]) {
  const { size, color, weight, bg, family } = opts;
  const label = useMemo(
    () => makeLabel(text, { size, color, weight, bg, family }),
    [text, size, color, weight, bg, family],
  );
  useEffect(() => () => label.texture.dispose(), [label]);
  return label;
}

function LabelSprite({
  text,
  position,
  height,
  opacity = 1,
  order = 10,
  ...opts
}: {
  text: string;
  position: [number, number, number];
  height: number;
  opacity?: number;
  order?: number;
  size: number;
  color: string;
  weight?: number;
  bg?: string;
}) {
  const label = useLabel(text, opts);
  return (
    <sprite position={position} scale={[height * label.aspect, height, 1]} renderOrder={order}>
      <spriteMaterial map={label.texture} transparent opacity={opacity} depthTest={false} depthWrite={false} />
    </sprite>
  );
}

function GlyphSprite({
  glyph,
  position,
  active,
}: {
  glyph: string;
  position: [number, number, number];
  active: boolean;
}) {
  const label = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d")!;
    ctx.font = GLYPH_FONT;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(glyph, 64, 68);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, [glyph]);
  useEffect(() => () => label.dispose(), [label]);
  return (
    <sprite position={position} scale={[0.36, 0.36, 1]} renderOrder={5}>
      <spriteMaterial
        map={label}
        color={active ? "#ffffff" : "#d9cff5"}
        opacity={active ? 1 : 0.8}
        transparent
        depthTest={false}
        depthWrite={false}
      />
    </sprite>
  );
}

/** Keep the whole zodiac ring in frame on tall and wide panels alike. */
function FitCamera() {
  useFrame(({ camera, size }) => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const aspect = size.width / Math.max(size.height, 1);
    const raw = (2 * Math.atan(0.56 / aspect) * 180) / Math.PI;
    const fov = Math.min(Math.max(raw, 38), 70);
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  });
  return null;
}

function Zodiac({ activeSign }: { activeSign: number | null }) {
  const inner = useMemo(() => circle(RING_IN), []);
  const outer = useMemo(() => circle(RING_OUT), []);
  return (
    <group>
      <group rotation={[-Math.PI / 2, 0, 0]}>
        {signs.map((s, i) => (
          <mesh key={s.name}>
            <ringGeometry
              args={[RING_IN, RING_OUT, 24, 1, (i * TAU) / 12, TAU / 12]}
            />
            <meshBasicMaterial
              color={
                i === activeSign ? "#5b3bb5" : i % 2 ? "#2a2049" : "#33295a"
              }
              side={THREE.DoubleSide}
              transparent
              opacity={0.92}
            />
          </mesh>
        ))}
      </group>
      <Line points={inner} color="#8b7bd1" lineWidth={1} transparent opacity={0.5} />
      <Line points={outer} color="#8b7bd1" lineWidth={1} transparent opacity={0.5} />
      {signs.map((s, i) => (
        <Line
          key={`spoke-${s.name}`}
          points={[onEcliptic(i * 30, RING_IN), onEcliptic(i * 30, RING_OUT)]}
          color="#8b7bd1"
          lineWidth={1}
          transparent
          opacity={0.5}
        />
      ))}
      {signs.map((s, i) => (
        <GlyphSprite
          key={`glyph-${s.name}`}
          glyph={s.glyph}
          position={onEcliptic(i * 30 + 15, (RING_IN + RING_OUT) / 2)}
          active={i === activeSign}
        />
      ))}
    </group>
  );
}

function Planet({
  position,
  focused,
  onFocus,
}: {
  position: BodyPosition;
  focused: boolean;
  onFocus: (key: BodyKey | null) => void;
}) {
  const body = BODIES.find((b) => b.key === position.key)!;
  const p = onEcliptic(position.lon, body.orbit);
  const track = useMemo(() => circle(body.orbit, 120), [body.orbit]);

  return (
    <group>
      <Line
        points={track}
        color="#ffffff"
        lineWidth={1}
        transparent
        opacity={focused ? 0.28 : 0.08}
      />
      <group position={p} scale={focused ? 1.55 : 1}>
        <mesh>
          <sphereGeometry args={[body.size, 32, 32]} />
          {body.key === "sun" ? (
            <meshBasicMaterial color={body.color} />
          ) : (
            <meshStandardMaterial
              color={body.color}
              emissive={body.color}
              emissiveIntensity={focused ? 0.55 : 0.18}
              roughness={0.75}
            />
          )}
        </mesh>
        {/* generous invisible hit area so small planets are easy to hover */}
        <mesh
          onPointerOver={(e) => {
            e.stopPropagation();
            onFocus(position.key);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            onFocus(null);
            document.body.style.cursor = "";
          }}
        >
          <sphereGeometry args={[Math.max(body.size * 2.2, 0.2), 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>

      {focused ? (
        <>
          <Line
            points={[[0, 0, 0], onEcliptic(position.lon, RING_OUT)]}
            color="#f2c46d"
            lineWidth={1.25}
            dashed
            dashSize={0.12}
            gapSize={0.08}
          />
          <LabelSprite
            text={`${position.name} in ${position.sign} ${position.deg}°${position.retro ? " · retrograde" : ""}`}
            position={[p[0], p[1] + 0.62, p[2]]}
            height={0.34}
            size={15}
            color="#221a33"
            bg="#faf8f2"
            order={20}
          />
        </>
      ) : null}
    </group>
  );
}

export type SkySceneProps = {
  positions: BodyPosition[];
  focus: BodyKey | null;
  onFocus: (key: BodyKey | null) => void;
  reducedMotion: boolean;
  coarsePointer: boolean;
  /** Desktop: the planet list overlays the lower panel, so aim below the ring to lift it. */
  lifted: boolean;
  /** False when the panel is off screen or the tab is hidden: stop rendering. */
  running: boolean;
};

export default function SkyScene({
  positions,
  focus,
  onFocus,
  reducedMotion,
  coarsePointer,
  lifted,
  running,
}: SkySceneProps) {
  const activeSign = positions.find((p) => p.key === focus)?.signIndex ?? null;

  return (
    <Canvas
      camera={{ position: [0, 6.2, 6.4], fov: 45 }}
      dpr={[1, 2]}
      frameloop={running ? "always" : "never"}
      gl={{ antialias: true, alpha: true }}
      onPointerMissed={() => onFocus(null)}
    >
      <FitCamera />
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} />
      <Stars radius={60} depth={30} count={2200} factor={3} saturation={0} fade speed={reducedMotion ? 0 : 0.4} />

      <Zodiac activeSign={activeSign} />

      <mesh>
        <sphereGeometry args={[0.14, 32, 32]} />
        <meshStandardMaterial color="#b9aee6" roughness={0.6} />
      </mesh>
      <LabelSprite text="Earth" position={[0, -0.34, 0]} height={0.2} size={14} color="#d9cff5" opacity={0.7} />

      {positions.map((p) => (
        <Planet key={p.key} position={p} focused={focus === p.key} onFocus={onFocus} />
      ))}

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableRotate={!coarsePointer}
        autoRotate={!reducedMotion && focus === null}
        autoRotateSpeed={0.35}
        enableDamping
        target={[0, lifted ? -1.45 : 0, 0]}
        minPolarAngle={0.25}
        maxPolarAngle={1.35}
      />
    </Canvas>
  );
}
