import { pickLang } from "@/lib/bilingual";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import * as THREE from "three";
import { Move, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Switch } from "@/components/ui/switch";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePageMeta } from "@/hooks/usePageMeta";
import { RoomScene } from "@/room/room";
import { LightingRig, LIGHTING_PRESETS } from "@/room/lighting";
import {
  FRAME_MATERIALS,
  DEFAULT_FRAME_ID,
  DEFAULT_MAT_WIDTH_CM,
  framedDimsM,
  dimsTextUnit,
  formatLengthUnit,
  applyPrintOptionsToScene,
  type LengthUnit,
} from "@/room/framing";
import { roomPreviewRecords, type PrintRecord } from "@/room/catalogAdapter";
import "./RoomPreview.css";

/* Starting capacity of the wall state array. The wall itself has no
   fixed limit: hanging a packet adds a frame per print inside it, and
   the array (and the scene's slots) grow to fit. */
const SLOT_COUNT = 6;
const PREHANG_COUNT = 3;
const DEFAULT_VIEW = { yaw: 0, pitch: 0.12, radius: 3.8 };
const VIEW_TARGET = new THREE.Vector3(0, 1.15, -0.4);
/* Zoom range shared by the wheel, pinch and button paths. The floor
   used to be 1.8; she asked to get much closer to a print on the wall
   (2026-12-04), so below the old floor the view target also dollies
   toward the wall (see the render loop) and the camera ends up about
   0.6 m short of the wall: close enough to read one print, never
   through the wall or a frame. */
const MIN_RADIUS = 0.45;
const MAX_RADIUS = 5;
const DOLLY_START_RADIUS = 1.8;
const MAX_DOLLY = 0.95;
/* The deep-zoom aim also rises from the room target toward the hang
   line (slot homes centre at y 1.8 in room.ts): without it the prints
   leave the top of the frame long before the camera gets close. */
const MAX_DOLLY_Y = 0.6;
const WALL_PLANE = new THREE.Plane(new THREE.Vector3(0, 0, 1), 1.55);

type SceneStatus = "loading" | "ready" | "error";

function recordTitle(record: PrintRecord, zh: boolean): string {
  return zh && record.titleZh ? record.titleZh : record.title;
}

function chosenSizeCm(record: PrintRecord, sizeIdx: number): { widthCm: number; heightCm: number } {
  return record.sizesCm[sizeIdx] ?? record.sizesCm[0] ?? { widthCm: 10, heightCm: 15 };
}

function printSizeInches(
  record: PrintRecord | undefined,
  sizeIdx: number,
): { wIn: number; hIn: number; stated: boolean } {
  if (!record) return { wIn: 4, hIn: 6, stated: false };
  const size = chosenSizeCm(record, sizeIdx);
  return { wIn: size.widthCm / 2.54, hIn: size.heightCm / 2.54, stated: true };
}

function statedSizeInches(record: PrintRecord, sizeIdx: number): { wIn: number; hIn: number } {
  const size = chosenSizeCm(record, sizeIdx);
  return { wIn: size.widthCm / 2.54, hIn: size.heightCm / 2.54 };
}

/* A packet hangs as one wall entry per print inside it; the entries
   are the record id plus a piece index. Plain prints hang as their
   own record id. */
function pieceIdsOf(record: PrintRecord): string[] {
  return record.contents?.length
    ? record.contents.map((_, i) => `${record.id}#${i}`)
    : [record.id];
}

function recordIdOfPiece(pieceId: string): string {
  return pieceId.split("#")[0];
}

function pieceTextureOf(record: PrintRecord, pieceId: string): string {
  if (!record.contents?.length) return record.textureUrl;
  const idx = Number(pieceId.split("#")[1] ?? 0);
  return record.contents[idx]?.textureUrl ?? record.textureUrl;
}

export default function RoomPreview() {
  const { lang } = useLanguage();
  const zh = lang === "zh";
  const records = useMemo(() => roomPreviewRecords, []);
  /* Deep link from a print or packet's detail page:
     /room-preview?print=<record id> hangs that record on arrival
     instead of the default pre-hang. */
  const [searchParams] = useSearchParams();
  const preselectIdRef = useRef<string | null>(searchParams.get("print"));

  const [wall, setWall] = useState<(string | null)[]>(() => Array<string | null>(SLOT_COUNT).fill(null));
  const [failedIds, setFailedIds] = useState<ReadonlySet<string>>(new Set());
  const [hangingIds, setHangingIds] = useState<ReadonlySet<string>>(new Set());
  const [focusedSlot, setFocusedSlot] = useState<number | null>(null);
  const [frameId, setFrameId] = useState(DEFAULT_FRAME_ID);
  const [hasMat, setHasMat] = useState(true);
  const [matWidthCm, setMatWidthCm] = useState(DEFAULT_MAT_WIDTH_CM);
  const [brightness, setBrightness] = useState(LIGHTING_PRESETS.afternoon.intensity);
  const [warmth, setWarmth] = useState(LIGHTING_PRESETS.afternoon.warmth);
  const [activePreset, setActivePreset] = useState<string | null>("afternoon");
  const [status, setStatus] = useState<SceneStatus>("loading");
  const [wallStatus, setWallStatus] = useState("");
  const [viewReset, setViewReset] = useState(0);
  /* One unit for every measurement on this page, visitor's choice,
     remembered across visits. */
  const [unit, setUnit] = useState<LengthUnit>(() => {
    try {
      return window.localStorage.getItem("room-preview-unit") === "in" ? "in" : "cm";
    } catch {
      return "cm";
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem("room-preview-unit", unit);
    } catch {
      /* storage unavailable: the choice lasts for this visit only */
    }
  }, [unit]);

  const mountRef = useRef<HTMLDivElement>(null);
  const wallRef = useRef(wall);
  const recordsRef = useRef(records);
  recordsRef.current = records;
  const focusedSlotRef = useRef(focusedSlot);
  focusedSlotRef.current = focusedSlot;
  const zhRef = useRef(zh);
  zhRef.current = zh;
  const unitRef = useRef(unit);
  unitRef.current = unit;
  const resetViewRef = useRef<() => void>(() => {});
  const zoomRef = useRef<(dir: number) => void>(() => {});
  const optionsRef = useRef({ frameId, hasMat, matWidthCm });
  const presetRef = useRef(activePreset);
  const roomApiRef = useRef<{
    room: RoomScene;
    lighting: LightingRig;
    applyOptions: () => void;
    clearSlot: (slotId: number) => void;
  } | null>(null);

  const [sizeChoice, setSizeChoice] = useState<Record<string, number>>({});
  const byId = useMemo(() => new Map(records.map((r) => [r.id, r])), [records]);
  const selected = useMemo(() => {
    const hungId = wall.find((id) => id !== null);
    return (hungId ? byId.get(recordIdOfPiece(hungId)) : undefined) ?? records[0];
  }, [wall, byId, records]);
  const selectedSizeIdx = selected ? (sizeChoice[selected.id] ?? 0) : 0;
  const size = printSizeInches(selected, selectedSizeIdx);
  /* The readout follows the same orientation rule as the wall: the
     stated size's long side follows the image. */
  const [selectedAspect, setSelectedAspect] = useState<number | null>(null);
  useEffect(() => {
    if (!selected) {
      setSelectedAspect(null);
      return;
    }
    let live = true;
    const img = new Image();
    img.onload = () => {
      if (live && img.width > 0) setSelectedAspect(img.width / img.height);
    };
    img.src = selected.contents?.[0]?.textureUrl ?? selected.textureUrl;
    return () => {
      live = false;
    };
  }, [selected]);
  if (
    selectedAspect !== null &&
    ((size.wIn > size.hIn && selectedAspect < 1) || (size.wIn < size.hIn && selectedAspect > 1))
  ) {
    const swapped = size.wIn;
    size.wIn = size.hIn;
    size.hIn = swapped;
  }
  const frame = FRAME_MATERIALS.find((f) => f.id === frameId) ?? FRAME_MATERIALS[1];
  const framed = framedDimsM(size.wIn, size.hIn, hasMat, matWidthCm);
  const hungCount = wall.filter(Boolean).length;

  optionsRef.current = { frameId, hasMat, matWidthCm };
  presetRef.current = activePreset;

  usePageMeta({
    title: pickLang(lang, "房间预览", "Room Preview"),
    description: zh
      ? "在配有家具的房间里，把艺术微喷挂上墙面，调整画框与灯光，看看它们在家中的样子。"
      : "Hang fine art prints on the wall of a furnished room, adjust the frame and lighting, and see how each print looks at home.",
    image: selected?.textureUrl,
    path: "/room-preview",
  });

  const setWallState = useCallback((next: (string | null)[]) => {
    wallRef.current = next;
    setWall(next);
  }, []);

  useEffect(() => {
    const mount = mountRef.current;
    const list = recordsRef.current;
    if (!mount || list.length === 0) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, failIfMajorPerformanceCaveat: false });
    } catch {
      setStatus("error");
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.style.cursor = "grab";

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#000000");
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 30);
    const room = new RoomScene(scene);
    const lighting = new LightingRig(scene);
    lighting.applyPreset(LIGHTING_PRESETS[presetRef.current ?? "afternoon"] ?? LIGHTING_PRESETS.afternoon);

    const applyOptions = () => {
      const opts = optionsRef.current;
      const currentFrame = FRAME_MATERIALS.find((f) => f.id === opts.frameId) ?? FRAME_MATERIALS[1];
      applyPrintOptionsToScene(room, {
        hasMat: opts.hasMat,
        matBorderM: opts.matWidthCm / 100,
        frameHex: currentFrame.hex,
      });
    };
    roomApiRef.current = {
      room,
      lighting,
      applyOptions,
      clearSlot: (slotId: number) => room.clearSlot(slotId),
    };
    applyOptions();

    let disposed = false;
    const prehang = async () => {
      const next = [...wallRef.current];
      /* A ?print= deep link replaces the default pre-hang: the linked
         record goes up instead, a packet with every print inside it. */
      const preselect = preselectIdRef.current
        ? list.find((r) => r.id === preselectIdRef.current)
        : undefined;
      const toHang: { record: PrintRecord; pieceId: string; slot: number }[] = preselect
        ? pieceIdsOf(preselect).map((pieceId, slot) => ({ record: preselect, pieceId, slot }))
        : list
            .slice(0, Math.min(PREHANG_COUNT, list.length))
            .map((record, slot) => ({ record, pieceId: pieceIdsOf(record)[0], slot }));
      if (preselect) {
        room.ensureSlots(toHang.length);
        while (next.length < toHang.length) next.push(null);
      }
      for (const { record, pieceId, slot } of toHang) {
        try {
          await room.setSlotArtwork(
            slot,
            { id: pieceId, image: pieceTextureOf(record, pieceId), ...statedSizeInches(record, 0) },
            false,
          );
          if (!disposed) next[slot] = pieceId;
        } catch (error) {
          console.error("Room preview texture could not load", record.id, error);
          if (!disposed) {
            setFailedIds((prev) => new Set(prev).add(record.id));
          }
        }
        if (disposed) return;
      }
      if (!disposed) {
        setWallState(next);
        if (preselect) setFocusedSlot(0);
        setStatus("ready");
      }
    };
    void prehang();
    room.loadFurniture().catch((error) => console.error("Room furniture could not load", error));

    // Viewpoint drag, following WallPreview: yaw/pitch/radius with damping.
    const view = { ...DEFAULT_VIEW };
    const goal = { ...DEFAULT_VIEW };
    const resetView = () => {
      goal.yaw = DEFAULT_VIEW.yaw;
      goal.pitch = DEFAULT_VIEW.pitch;
      goal.radius = DEFAULT_VIEW.radius;
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const raycaster = new THREE.Raycaster();
    const el = renderer.domElement;
    let draggingView = false;
    let draggingFrame: number | null = null;
    const dragOffset = new THREE.Vector3();
    let px = 0;
    let py = 0;
    let downX = 0;
    let downY = 0;
    let moved = false;
    /* Active pointers, for pinch zoom on touch screens: two fingers
       adjust the same radius the wheel uses. Once a pinch happens the
       rest of that gesture stays inert, so lifting one finger does not
       resume a view or frame drag mid-gesture. */
    const activePointers = new Map<number, { x: number; y: number }>();
    let pinch: { startDist: number; startRadius: number } | null = null;
    let gestureInert = false;
    const pinchDistance = () => {
      const [a, b] = [...activePointers.values()];
      return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
    };

    const pointerToRay = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const pointer = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointer, camera);
      return raycaster;
    };
    const pickSlot = (e: PointerEvent): number | null => {
      const hits = pointerToRay(e).intersectObjects(room.slots.map((s) => s.group), true);
      if (hits.length === 0) return null;
      let node: THREE.Object3D | null = hits[0].object;
      while (node && node.userData.slotId === undefined) node = node.parent;
      return node ? (node.userData.slotId as number) : null;
    };
    const wallPoint = (e: PointerEvent): THREE.Vector3 | null => {
      const point = new THREE.Vector3();
      return pointerToRay(e).ray.intersectPlane(WALL_PLANE, point) ? point : null;
    };

    const onDown = (e: PointerEvent) => {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 2) {
        pinch = { startDist: pinchDistance(), startRadius: goal.radius };
        gestureInert = false;
        draggingView = false;
        draggingFrame = null;
        moved = true;
        el.setPointerCapture(e.pointerId);
        el.style.cursor = "grabbing";
        return;
      }
      if (activePointers.size > 1 || gestureInert) return;
      downX = e.clientX;
      downY = e.clientY;
      px = e.clientX;
      py = e.clientY;
      moved = false;
      const slotId = pickSlot(e);
      if (slotId !== null && room.slots[slotId]?.artworkId) {
        const point = wallPoint(e);
        draggingFrame = slotId;
        if (point) dragOffset.copy(point).sub(room.slots[slotId].group.position);
        el.setPointerCapture(e.pointerId);
        el.style.cursor = "move";
      } else {
        draggingView = true;
        el.setPointerCapture(e.pointerId);
        el.style.cursor = "grabbing";
      }
    };
    const onMove = (e: PointerEvent) => {
      const tracked = activePointers.get(e.pointerId);
      if (tracked) {
        tracked.x = e.clientX;
        tracked.y = e.clientY;
      }
      if (pinch && activePointers.size >= 2) {
        const dist = pinchDistance();
        if (dist > 0 && pinch.startDist > 0) {
          goal.radius = THREE.MathUtils.clamp(pinch.startRadius * (pinch.startDist / dist), MIN_RADIUS, MAX_RADIUS);
        }
        moved = true;
        return;
      }
      if (gestureInert) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 4) moved = true;
      if (draggingFrame !== null) {
        const point = wallPoint(e);
        if (point) room.setFreePosition(draggingFrame, point.x - dragOffset.x, point.y - dragOffset.y);
        return;
      }
      if (!draggingView) return;
      goal.yaw = THREE.MathUtils.clamp(goal.yaw - (e.clientX - px) * 0.005, -0.6, 0.6);
      goal.pitch = THREE.MathUtils.clamp(goal.pitch + (e.clientY - py) * 0.004, -0.03, 0.38);
      px = e.clientX;
      py = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      if (pinch && activePointers.size < 2) {
        pinch = null;
        gestureInert = true;
        draggingView = false;
        draggingFrame = null;
        el.style.cursor = "grab";
        return;
      }
      if (activePointers.size === 0) gestureInert = false;
      if (draggingFrame !== null && !moved) {
        setFocusedSlot(draggingFrame);
        const slot = room.slots[draggingFrame];
        const record = list.find((r) => r.id === recordIdOfPiece(slot.artworkId ?? ""));
        if (record) {
          const isZh = zhRef.current;
          setWallStatus(
            isZh
              ? `${recordTitle(record, true)} 已选中，可用方向键移动。`
              : `${recordTitle(record, false)} selected. Use the arrow keys to move it.`,
          );
        }
      }
      draggingView = false;
      draggingFrame = null;
      el.style.cursor = "grab";
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      goal.radius = THREE.MathUtils.clamp(goal.radius + e.deltaY * 0.0025, MIN_RADIUS, MAX_RADIUS);
    };
    const onKey = (e: KeyboardEvent) => {
      const slotId = focusedSlotRef.current;
      if (slotId !== null && room.slots[slotId]?.artworkId) {
        const step = 0.05;
        const slot = room.slots[slotId];
        if (e.key === "ArrowLeft") room.setFreePosition(slotId, slot.group.position.x - step, slot.group.position.y);
        else if (e.key === "ArrowRight") room.setFreePosition(slotId, slot.group.position.x + step, slot.group.position.y);
        else if (e.key === "ArrowUp") room.setFreePosition(slotId, slot.group.position.x, slot.group.position.y + step);
        else if (e.key === "ArrowDown") room.setFreePosition(slotId, slot.group.position.x, slot.group.position.y - step);
        else if (e.key === "Escape") setFocusedSlot(null);
        else return;
        if (e.key.startsWith("Arrow")) {
          e.preventDefault();
          const record = list.find((r) => r.id === recordIdOfPiece(slot.artworkId ?? ""));
          if (record) {
            const xCm = Math.round(slot.group.position.x * 100);
            const yCm = Math.round(slot.group.position.y * 100);
            const isZh = zhRef.current;
            const u = unitRef.current;
            setWallStatus(
              isZh
                ? `${recordTitle(record, true)} 已移至墙面（中心偏 ${formatLengthUnit(xCm, u, true)}，离地 ${formatLengthUnit(yCm, u, true)}）。`
                : `${recordTitle(record, false)} moved to ${formatLengthUnit(xCm, u, false)} from centre, ${formatLengthUnit(yCm, u, false)} from the floor.`,
            );
          }
        }
        return;
      }
      const step = 0.07;
      if (e.key === "ArrowLeft") goal.yaw = THREE.MathUtils.clamp(goal.yaw + step, -0.6, 0.6);
      else if (e.key === "ArrowRight") goal.yaw = THREE.MathUtils.clamp(goal.yaw - step, -0.6, 0.6);
      else if (e.key === "ArrowUp") goal.pitch = THREE.MathUtils.clamp(goal.pitch + step / 2, -0.03, 0.38);
      else if (e.key === "ArrowDown") goal.pitch = THREE.MathUtils.clamp(goal.pitch - step / 2, -0.03, 0.38);
      else return;
      e.preventDefault();
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("wheel", onWheel, { passive: false });
    el.tabIndex = 0;
    el.setAttribute("role", "application");
    el.setAttribute("aria-describedby", "room-preview-instructions");
    el.addEventListener("keydown", onKey);
    resetViewRef.current = resetView;
    zoomRef.current = (dir: number) => {
      goal.radius = THREE.MathUtils.clamp(goal.radius * (dir > 0 ? 0.78 : 1.28), MIN_RADIUS, MAX_RADIUS);
    };

    const resize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = camera.aspect >= 1.7 ? 45 : camera.aspect >= 1.1 ? 52 : 64;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    const clock = new THREE.Clock();
    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const k = reduced ? 1 : 0.12;
      view.yaw += (goal.yaw - view.yaw) * k;
      view.pitch += (goal.pitch - view.pitch) * k;
      view.radius += (goal.radius - view.radius) * k;
      if (Math.abs(goal.yaw - view.yaw) < 0.0004) view.yaw = goal.yaw;
      if (Math.abs(goal.pitch - view.pitch) < 0.0004) view.pitch = goal.pitch;
      if (Math.abs(goal.radius - view.radius) < 0.0004) view.radius = goal.radius;
      const cp = Math.cos(view.pitch);
      // Past the old 1.8 floor the target dollies toward the wall as
      // the radius shrinks, so a full zoom-in ends up close to the
      // prints themselves instead of to a point floating in mid-room.
      const dollyT =
        THREE.MathUtils.clamp((DOLLY_START_RADIUS - view.radius) / (DOLLY_START_RADIUS - MIN_RADIUS), 0, 1);
      const targetZ = VIEW_TARGET.z - dollyT * MAX_DOLLY;
      const targetY = VIEW_TARGET.y + dollyT * MAX_DOLLY_Y;
      camera.position.set(
        VIEW_TARGET.x + view.radius * Math.sin(view.yaw) * cp,
        targetY + view.radius * Math.sin(view.pitch),
        targetZ + view.radius * Math.cos(view.yaw) * cp,
      );
      camera.lookAt(VIEW_TARGET.x, targetY, targetZ);
      room.update(dt);
      lighting.update(scene, dt, reduced);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("keydown", onKey);
      roomApiRef.current = null;
      room.dispose();
      scene.remove(room.group);
      renderer.dispose();
      renderer.forceContextLoss();
      if (mount.contains(el)) mount.removeChild(el);
    };
  }, [setWallState]);

  useEffect(() => {
    roomApiRef.current?.applyOptions();
  }, [frameId, hasMat, matWidthCm, wall]);

  useEffect(() => {
    roomApiRef.current?.lighting.setBrightness(brightness);
  }, [brightness]);

  useEffect(() => {
    roomApiRef.current?.lighting.setWarmth(warmth);
  }, [warmth]);

  useEffect(() => {
    if (viewReset > 0) resetViewRef.current();
  }, [viewReset]);

  const zoomBy = (dir: number) => zoomRef.current(dir);

  const toggleRecord = async (record: PrintRecord) => {
    const api = roomApiRef.current;
    if (!api) return;
    const pieces = pieceIdsOf(record);
    const current = [...wallRef.current];
    const onWallAt = pieces
      .map((piece) => current.indexOf(piece))
      .filter((idx) => idx !== -1);
    if (onWallAt.length) {
      onWallAt.forEach((idx) => {
        current[idx] = null;
        api.clearSlot(idx);
      });
      if (focusedSlot !== null && onWallAt.includes(focusedSlot)) setFocusedSlot(null);
      setWallState(current);
      setWallStatus("");
      return;
    }
    /* Hang every piece: fill empty slots first, then grow the wall. */
    const next = [...current];
    const targets: number[] = [];
    for (const piece of pieces) {
      let idx = next.indexOf(null);
      if (idx === -1) {
        next.push(piece);
        idx = next.length - 1;
      } else {
        next[idx] = piece;
      }
      targets.push(idx);
    }
    api.room.ensureSlots(next.length);
    setFailedIds((prev) => {
      if (!prev.has(record.id)) return prev;
      const cleaned = new Set(prev);
      cleaned.delete(record.id);
      return cleaned;
    });
    setHangingIds((prev) => new Set(prev).add(record.id));
    setWallState(next);
    const sizeIdx = sizeChoice[record.id] ?? 0;
    try {
      for (let k = 0; k < pieces.length; k += 1) {
        await api.room.setSlotArtwork(
          targets[k],
          { id: pieces[k], image: pieceTextureOf(record, pieces[k]), ...statedSizeInches(record, sizeIdx) },
          true,
        );
      }
      setWallStatus(
        zh
          ? `${recordTitle(record, true)} 已挂上墙面。`
          : `${recordTitle(record, false)} hung on the wall.`,
      );
    } catch (error) {
      console.error("Room preview texture could not load", record.id, error);
      setWallState(
        wallRef.current.map((id) => (id !== null && pieces.includes(id) ? null : id)),
      );
      setFailedIds((prev) => new Set(prev).add(record.id));
      setWallStatus(
        zh
          ? `${recordTitle(record, true)} 未能加载，该位置保持空白。`
          : `${recordTitle(record, false)} could not load, so the slot stays empty.`,
      );
    } finally {
      setHangingIds((prev) => {
        const cleaned = new Set(prev);
        cleaned.delete(record.id);
        return cleaned;
      });
      roomApiRef.current?.applyOptions();
    }
  };

  /* Re-hang a record's pieces at a newly chosen print size. */
  const changeSize = async (record: PrintRecord, sizeIdx: number) => {
    setSizeChoice((prev) => ({ ...prev, [record.id]: sizeIdx }));
    const api = roomApiRef.current;
    if (!api) return;
    const pieces = pieceIdsOf(record);
    const current = wallRef.current;
    for (const piece of pieces) {
      const idx = current.indexOf(piece);
      if (idx === -1) continue;
      try {
        await api.room.setSlotArtwork(
          idx,
          { id: piece, image: pieceTextureOf(record, piece), ...statedSizeInches(record, sizeIdx) },
          false,
        );
      } catch (error) {
        console.error("Room preview texture could not load", record.id, error);
      }
    }
    roomApiRef.current?.applyOptions();
  };

  const clearWall = () => {
    const api = roomApiRef.current;
    wall.forEach((id, slotId) => {
      if (id !== null) api?.clearSlot(slotId);
    });
    setWallState(wallRef.current.map(() => null));
    setFocusedSlot(null);
    setWallStatus(pickLang(lang, "墙面已清空。", "The wall is clear."));
  };

  const alignGrid = () => {
    const api = roomApiRef.current;
    if (!api) return;
    let aligned = false;
    wall.forEach((id, slotId) => {
      if (id !== null && api.room.alignSlot(slotId)) aligned = true;
    });
    setFocusedSlot(null);
    if (aligned) setWallStatus(pickLang(lang, "已对齐网格。", "Frames aligned to the grid."));
  };

  const applyPreset = (key: string) => {
    const preset = LIGHTING_PRESETS[key];
    if (!preset) return;
    setActivePreset(key);
    setBrightness(preset.intensity);
    setWarmth(preset.warmth);
    roomApiRef.current?.lighting.applyPreset(preset);
  };

  const controlsDisabled = status !== "ready";
  const framedCm = {
    w: Math.round(framed.widthM * 100),
    h: Math.round(framed.heightM * 100),
  };
  const printCm = {
    w: Math.round(size.wIn * 2.54),
    h: Math.round(size.hIn * 2.54),
  };
  const readout = size.stated
    ? zh
      ? `装裱后：${dimsTextUnit(framedCm.w, framedCm.h, unit, true)} 印刷：${dimsTextUnit(printCm.w, printCm.h, unit, true)} ${hasMat ? `含 ${formatLengthUnit(matWidthCm, unit, true)} 卡纸` : "无卡纸"}`
      : `Framed: ${dimsTextUnit(framedCm.w, framedCm.h, unit, false)} Print: ${dimsTextUnit(printCm.w, printCm.h, unit, false)} ${hasMat ? `Mat ${formatLengthUnit(matWidthCm, unit, false)}` : "No mat"}`
    : zh
      ? `装裱（预览）：按图片比例 未注明印刷尺寸 ${hasMat ? `含 ${formatLengthUnit(matWidthCm, unit, true)} 卡纸` : "无卡纸"}`
      : `Framed (preview): follows the loaded image's proportions Print size not stated for this work ${hasMat ? `Mat ${formatLengthUnit(matWidthCm, unit, false)}` : "No mat"}`;
  const selectedTitle = selected ? recordTitle(selected, zh) : "";
  const selectedPrintInfo = selected ? (pickLang(lang, (selected.printInfoZh ?? selected.printInfo), selected.printInfo)) : undefined;

  return (
    <div className="room-preview min-h-screen bg-background text-foreground flex flex-col">
      <Header />
      <main className="flex-1 border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link
            to="/catalogs"
            className="font-helvetica text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            {pickLang(lang, "← 返回作品系列", "← Back to Catalogs")}
          </Link>
          <div className="flex flex-wrap items-end justify-between gap-4 mt-4">
            <div>
              <h1 className="shop-title gloria-title text-4xl leading-none">
                {pickLang(lang, "房间预览", "Room Preview")}
              </h1>
              <p className="description-html text-sm text-muted-foreground leading-relaxed mt-3 max-w-xl">
                {zh
                  ? "在配有家具的房间里，把艺术微喷挂上墙面。拖动画框移动位置，调整画框与灯光，看看它们在家中的样子。"
                  : "Hang fine art prints on the wall of a furnished room. Drag a frame to move it, and use the frame and lighting controls to see each print at home."}
              </p>
            </div>
          </div>
        </div>

        {records.length === 0 ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
            <p className="text-sm text-muted-foreground">
              {zh
                ? "房间预览暂无可用的艺术微喷。"
                : "No fine art prints are available for room preview yet."}
            </p>
            <div className="flex flex-wrap gap-4 mt-4 text-sm">
              <Link to="/watercolor-catalog" className="text-primary hover:opacity-80">
                {pickLang(lang, "水彩目录 →", "Watercolor catalog →")}
              </Link>
              <Link to="/remains-catalog" className="text-primary hover:opacity-80">
                {pickLang(lang, "《遗迹》目录 →", "Remains catalog →")}
              </Link>
              <Link to="/21spirit-catalog" className="text-primary hover:opacity-80">
                {pickLang(lang, "《21世纪精神》目录 →", "21 Spirit catalog →")}
              </Link>
              <Link to="/photography-catalog" className="text-primary hover:opacity-80">
                {pickLang(lang, "摄影目录 →", "Photography catalog →")}
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-end gap-2 mb-2">
                <span className="sans-label text-[11px] uppercase tracking-widest text-muted-foreground">
                  {pickLang(lang, "单位", "Units")}
                </span>
                <div className="flex" role="group" aria-label={pickLang(lang, "选择单位", "Choose units")}>
                  {(["cm", "in"] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setUnit(u)}
                      aria-pressed={unit === u}
                      className={`sans-label text-[11px] uppercase tracking-widest px-3 py-1.5 border transition-colors ${
                        unit === u ? "border-primary ring-1 ring-primary" : "border-border hover:border-foreground"
                      }`}
                    >
                      {u === "cm" ? (pickLang(lang, "厘米", "cm")) : pickLang(lang, "英寸", "in")}
                    </button>
                  ))}
                </div>
              </div>
              <div className="room-preview-stage relative border border-border overflow-hidden">
                <div
                  ref={mountRef}
                  className="w-full h-[58vh] min-h-[340px] sm:h-[64vh]"
                  aria-label={pickLang(lang, "三维房间预览，拖动改变视角，双指捏合缩放", "3D room preview, drag to shift the viewpoint, pinch to zoom")}
                />
                <p className="sr-only" role="status" aria-live="polite">
                  {status === "loading"
                    ? zh
                      ? "三维预览正在加载。"
                      : "The 3D preview is loading."
                    : status === "error"
                      ? zh
                        ? "三维预览加载失败。"
                        : "The 3D preview could not load."
                      : zh
                        ? "三维预览已加载。"
                        : "The 3D preview is ready."}
                </p>
                {status === "loading" && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black pointer-events-none">
                    <span className="text-xs uppercase tracking-widest text-white/50">
                      {pickLang(lang, "加载中…", "Loading…")}
                    </span>
                  </div>
                )}
                {status === "error" && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black px-6">
                    <p className="text-xs text-white/70 text-center">
                      {pickLang(lang, "预览加载失败，请检查网络后刷新。", "The preview could not load. Check your connection and refresh.")}
                    </p>
                  </div>
                )}
                {selected && status !== "error" && (
                  <div className="absolute top-3 left-3 bg-black/55 text-white px-3 py-2 pointer-events-none">
                    <p className="text-[11px] uppercase tracking-widest">{selectedTitle}</p>
                    {size.stated && (
                      <p className="text-[11px] text-white/70">
                        {pickLang(lang, "含框", "Framed")} {dimsTextUnit(framedCm.w, framedCm.h, unit, zh)}
                      </p>
                    )}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setViewReset((v) => v + 1)}
                  className="sans-label absolute top-3 right-3 inline-flex items-center gap-2 bg-black/55 text-white text-[11px] uppercase tracking-widest px-3 py-2 hover:text-primary transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {pickLang(lang, "重置视角", "Reset view")}
                </button>
                <div className="absolute bottom-3 right-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => zoomBy(-1)}
                    aria-label={pickLang(lang, "拉远", "Zoom out")}
                    className="bg-black/55 text-white p-2.5 hover:text-primary transition-colors"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => zoomBy(1)}
                    aria-label={pickLang(lang, "拉近", "Zoom in")}
                    className="bg-black/55 text-white p-2.5 hover:text-primary transition-colors"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                </div>
                <p
                  id="room-preview-instructions"
                  className="absolute bottom-3 left-3 inline-flex items-center gap-2 bg-black/55 text-white text-[11px] px-3 py-2 pointer-events-none"
                >
                  <Move className="h-3.5 w-3.5" />
                  {pickLang(lang, "拖动换视角 双指捏合或滚轮缩放 拖动画框移动", "Drag to look around Pinch or scroll to zoom Drag a frame to move it")}
                </p>
              </div>
              <p className="text-[11px] text-muted-foreground mt-2">
                {zh
                  ? `墙高 ${formatLengthUnit(275, unit, true)}。点击已挂的画框后，可用方向键移动；按 Esc 取消选中。注明尺寸的版画会裁切至该尺寸居中显示；未注明尺寸的，画框按图片比例预览。`
                  : `Wall ${formatLengthUnit(275, unit, false)} high. Click a hung frame, then use the arrow keys to move it; press Esc to deselect. Prints with a stated size are centre-cropped to fill it; otherwise the frame follows the image's proportions.`}
              </p>
              <p className="text-xs mt-2 min-h-4" role="status" aria-live="polite">
                {wallStatus}
              </p>
            </div>

            {status === "error" ? (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <h2 className="sans-label text-xs uppercase tracking-widest mb-3">
                  {pickLang(lang, "版画", "Prints")}
                </h2>
                <p className="text-sm text-muted-foreground mb-6">
                  {zh
                    ? "三维工作室未能加载，这些版画以照片形式展示如下。"
                    : "The 3D studio could not load. The prints are shown below as photographs."}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {records.map((record) => (
                    <Link key={record.id} to={record.detailPath} className="group block">
                      <span className="block overflow-hidden bg-black aspect-[4/5]">
                        <img src={record.textureUrl} alt={recordTitle(record, zh)} className="w-full h-full object-cover" loading="lazy" />
                      </span>
                      {record.title && (
                        <span className="product-title block text-xs mt-2 leading-snug">{recordTitle(record, zh)}</span>
                      )}
                      <span className="block text-xs text-muted-foreground mt-1">
                        ${record.price}
                        {record.soldOut ? (pickLang(lang, " 已售罄", " Sold out")) : ""}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-10">
                  <div className="space-y-8">
                    <section>
                      <h2 className="sans-label text-xs uppercase tracking-widest mb-3">
                        {pickLang(lang, "版画", "Prints")} {hungCount}
                      </h2>
                      <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 xl:grid-cols-8" role="group" aria-label={pickLang(lang, "选择版画", "Choose prints")}>
                        {records.map((record) => {
                          const hung = wall.some((id) => id !== null && recordIdOfPiece(id) === record.id);
                          const failed = failedIds.has(record.id);
                          const hanging = hangingIds.has(record.id);
                          return (
                            <button
                              key={record.id}
                              type="button"
                              disabled={controlsDisabled || hanging}
                              onClick={() => void toggleRecord(record)}
                              aria-pressed={hung}
                              className={`w-full text-left ${hung ? "" : "opacity-70 hover:opacity-100"} ${controlsDisabled ? "cursor-wait" : ""}`}
                            >
                              <span
                                className={`relative block aspect-square w-full overflow-hidden bg-black ${
                                  hung ? "ring-2 ring-primary" : failed ? "border border-destructive" : "border border-border"
                                }`}
                              >
                                <img src={record.imageUrl} alt={recordTitle(record, zh)} className="w-full h-full object-cover" loading="lazy" />
                                <span className="absolute bottom-0 left-0 bg-black/70 text-white text-[10px] px-1.5 py-0.5">
                                  ${record.price}
                                </span>
                              </span>
                              <span className="product-title block text-xs mt-2 leading-snug h-8 overflow-hidden">
                                {recordTitle(record, zh)}
                                {record.soldOut ? (pickLang(lang, "（已售罄）", " (sold out)")) : ""}
                              </span>
                              {failed && (
                                <span className="block text-[11px] text-destructive mt-1">
                                  {pickLang(lang, "加载失败，请重试。", "Could not load — try again.")}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  </div>

                  <aside>
                    <div className="flex gap-2 flex-wrap mb-6">
                      <button
                        type="button"
                        disabled={controlsDisabled || hungCount === 0}
                        onClick={clearWall}
                        className="sans-label text-xs uppercase tracking-widest px-3 py-2 border border-border hover:border-foreground transition-colors disabled:opacity-40"
                      >
                        {pickLang(lang, "清空墙面", "Clear wall")}
                      </button>
                      <button
                        type="button"
                        disabled={controlsDisabled || hungCount === 0}
                        onClick={alignGrid}
                        className="sans-label text-xs uppercase tracking-widest px-3 py-2 border border-border hover:border-foreground transition-colors disabled:opacity-40"
                      >
                        {pickLang(lang, "对齐网格", "Align grid")}
                      </button>
                    </div>
                    <h3 className="control-label">{pickLang(lang, "画框", "Frame")}</h3>
                    <div className="flex gap-2 flex-wrap" role="group" aria-label={pickLang(lang, "选择画框", "Choose frame")}>
                      {FRAME_MATERIALS.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          disabled={controlsDisabled}
                          onClick={() => setFrameId(f.id)}
                          aria-pressed={frameId === f.id}
                          className={`inline-flex items-center gap-2 text-xs px-3 py-2 border transition-colors ${
                            frameId === f.id ? "border-primary ring-1 ring-primary" : "border-border hover:border-foreground"
                          }`}
                        >
                          <span className="inline-block w-4 h-4 border border-foreground/30" style={{ backgroundColor: f.hex }} />
                          {pickLang(lang, f.zh, f.en)}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-3 mt-5">
                      <Switch
                        id="room-preview-mat-toggle"
                        checked={hasMat}
                        onCheckedChange={setHasMat}
                        disabled={controlsDisabled}
                        aria-label={pickLang(lang, "卡纸装裱", "Mat")}
                      />
                      <label htmlFor="room-preview-mat-toggle" className="sans-label text-xs uppercase tracking-widest cursor-pointer">
                        {pickLang(lang, "卡纸装裱", "Mat")}
                      </label>
                      <span className="flex items-center gap-2 ml-auto">
                        <input
                          type="range"
                          min={unit === "cm" ? "0.5" : "0.25"}
                          max={unit === "cm" ? "8" : "3.25"}
                          step={unit === "cm" ? "0.5" : "0.25"}
                          value={unit === "cm" ? matWidthCm : Math.round((matWidthCm / 2.54) * 4) / 4}
                          disabled={controlsDisabled || !hasMat}
                          onChange={(e) =>
                            setMatWidthCm(unit === "cm" ? Number(e.target.value) : Number(e.target.value) * 2.54)
                          }
                          aria-label={pickLang(lang, "卡纸宽度", "Mat width")}
                        />
                        <output className="text-xs w-12 text-right">{formatLengthUnit(matWidthCm, unit, zh)}</output>
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">{readout}</p>

                    <h3 className="lighting-heading">{pickLang(lang, "房间灯光", "Room Lighting")}</h3>
                    <div className="space-y-3">
                      <label className="flex items-center gap-3 text-xs">
                        <span className="w-20 shrink-0">{pickLang(lang, "亮度", "Brightness")}</span>
                        <input
                          type="range"
                          min="0.3"
                          max="1.6"
                          step="0.05"
                          value={brightness}
                          disabled={controlsDisabled}
                          onChange={(e) => {
                            setBrightness(Number(e.target.value));
                            setActivePreset(null);
                          }}
                          aria-label={pickLang(lang, "亮度", "Brightness")}
                          className="flex-1"
                        />
                        <span className="w-10 text-right">{brightness.toFixed(2)}</span>
                      </label>
                      <label className="flex items-center gap-3 text-xs">
                        <span className="w-20 shrink-0">{pickLang(lang, "暖度", "Warmth")}</span>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.05"
                          value={warmth}
                          disabled={controlsDisabled}
                          onChange={(e) => {
                            setWarmth(Number(e.target.value));
                            setActivePreset(null);
                          }}
                          aria-label={pickLang(lang, "暖度", "Warmth")}
                          className="flex-1"
                        />
                        <span className="w-10 text-right">{warmth.toFixed(2)}</span>
                      </label>
                      <div className="flex gap-2 flex-wrap" role="group" aria-label={pickLang(lang, "灯光预设", "Lighting presets")}>
                        {(["morning", "afternoon", "evening"] as const).map((key) => (
                          <button
                            key={key}
                            type="button"
                            disabled={controlsDisabled}
                            onClick={() => applyPreset(key)}
                            aria-pressed={activePreset === key}
                            className={`sans-label text-xs uppercase tracking-widest px-3 py-2 border transition-colors ${
                              activePreset === key ? "border-primary ring-1 ring-primary" : "border-border hover:border-foreground"
                            }`}
                          >
                            {key === "morning" ? (pickLang(lang, "早晨", "Morning")) : key === "afternoon" ? (pickLang(lang, "下午", "Afternoon")) : pickLang(lang, "傍晚", "Evening")}
                          </button>
                        ))}
                      </div>
                    </div>

                    {selected && (
                      <div className="border border-border p-5 mt-8 h-fit">
                        <h2 className="sans-label text-xs uppercase tracking-widest mb-4">
                          {pickLang(lang, "所选作品", "Selected print")}
                        </h2>
                        {selected.sizesCm.length > 1 && (
                          <div className="flex gap-2 flex-wrap mb-4" role="group" aria-label={pickLang(lang, "选择印刷尺寸", "Choose print size")}>
                            {selected.sizesCm.map((option, idx) => (
                              <button
                                key={`${option.widthCm}x${option.heightCm}`}
                                type="button"
                                disabled={controlsDisabled}
                                onClick={() => void changeSize(selected, idx)}
                                aria-pressed={selectedSizeIdx === idx}
                                className={`text-xs px-3 py-2 border transition-colors ${
                                  selectedSizeIdx === idx
                                    ? "border-primary ring-1 ring-primary"
                                    : "border-border hover:border-foreground"
                                }`}
                              >
                                {dimsTextUnit(option.widthCm, option.heightCm, unit, zh)}
                              </button>
                            ))}
                          </div>
                        )}
                        <dl className="text-xs space-y-2 text-muted-foreground">
                          {selected.contents?.length ? (
                            <div className="flex justify-between gap-4">
                              <dt>{pickLang(lang, "包内", "In packet")}</dt>
                              <dd className="text-foreground">
                                {pickLang(lang, `${selected.contents.length} 张`, `${selected.contents.length} prints`)}
                              </dd>
                            </div>
                          ) : null}
                          <div className="flex justify-between gap-4">
                            <dt>{pickLang(lang, "印刷", "Print")}</dt>
                            <dd className="text-foreground">
                              {size.stated ? dimsTextUnit(printCm.w, printCm.h, unit, zh) : pickLang(lang, "未注明", "Not stated")}
                            </dd>
                          </div>
                          <div className="flex justify-between gap-4">
                            <dt>{pickLang(lang, "含框", "Framed")}</dt>
                            <dd className="text-foreground">
                              {size.stated ? dimsTextUnit(framedCm.w, framedCm.h, unit, zh) : pickLang(lang, "预览（按图片比例）", "Preview (image proportions)")}
                            </dd>
                          </div>
                          <div className="flex justify-between gap-4">
                            <dt>{pickLang(lang, "价格", "Price")}</dt>
                            <dd className="text-foreground">
                              ${selected.price}
                              {selected.priceLabel ? ` (${selected.priceLabel})` : ""}
                            </dd>
                          </div>
                        </dl>
                        {selectedPrintInfo && (
                          <p className="text-[11px] text-muted-foreground mt-3 leading-relaxed">{selectedPrintInfo}</p>
                        )}
                        <Link
                          to={selected.detailPath}
                          className="sans-label inline-block mt-6 text-xs uppercase tracking-widest text-primary hover:opacity-80 transition-opacity"
                        >
                          {pickLang(lang, "查看并购买这件作品 →", "View & buy this artwork →")}
                        </Link>
                      </div>
                    )}
                  </aside>
                </div>
              </div>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
