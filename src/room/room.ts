import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export interface RoomArtwork {
  id: string;
  image: string;
  /** Stated print size, in inches. Absent when no size is stated: the
      slot then follows the loaded texture's aspect instead. */
  wIn?: number;
  hIn?: number;
}

export interface WallSlot {
  id: number;
  group: THREE.Group;
  printMesh: THREE.Mesh;
  frameMesh: THREE.Mesh;
  matMesh: THREE.Mesh;
  backingMesh: THREE.Mesh;
  frameMat: THREE.MeshStandardMaterial;
  printMat: THREE.MeshStandardMaterial;
  artworkId: string | null;
  /** This slot's print size, in inches: the stated size, or the
      texture-aspect preview size once the texture has loaded. */
  printWIn: number;
  printHIn: number;
  home: THREE.Vector3;
  start: THREE.Vector3;
  pinned: boolean;
  fadingOut: boolean;
  freePosition: THREE.Vector3 | null;
  requestSeq: number;
  tween: { t: number; duration: number; from: THREE.Vector3; pending: string | null } | null;
}

/* Frame/mat options shared by every slot. Print size is per slot:
   each slot keeps its own stated size, or its texture-aspect size. */
export interface PrintOptions {
  hasMat: boolean;
  matBorderM: number;
  frameHex: string;
}

const WALL_Z = -1.55;
const FRAME_WIDTH = 0.019;

const easeOutBack = (t: number): number => {
  const c = 1.70158;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

interface MeshComponent {
  tris: number[];
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

interface ComponentBox {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

/* Connected components of an indexed geometry, via union-find by
   size with path halving. Returns each component's triangles and
   bounds, keyed by root vertex. */
function collectMeshComponents(
  index: THREE.BufferAttribute,
  position: THREE.BufferAttribute | THREE.InterleavedBufferAttribute,
): Map<number, MeshComponent> {
  const parent = new Int32Array(position.count);
  const size = new Int32Array(position.count).fill(1);
  for (let i = 0; i < parent.length; i += 1) parent[i] = i;
  const find = (a: number): number => {
    while (parent[a] !== a) {
      parent[a] = parent[parent[a]];
      a = parent[a];
    }
    return a;
  };
  const union = (x: number, y: number): void => {
    let rx = find(x);
    let ry = find(y);
    if (rx === ry) return;
    if (size[rx] < size[ry]) {
      const tmp = rx;
      rx = ry;
      ry = tmp;
    }
    parent[ry] = rx;
    size[rx] += size[ry];
  };
  const triCount = index.count / 3;
  for (let t = 0; t < triCount; t += 1) {
    union(index.getX(t * 3), index.getX(t * 3 + 1));
    union(index.getX(t * 3 + 1), index.getX(t * 3 + 2));
  }
  const components = new Map<number, MeshComponent>();
  for (let t = 0; t < triCount; t += 1) {
    const root = find(index.getX(t * 3));
    let info = components.get(root);
    if (!info) {
      info = { tris: [], minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity, minZ: Infinity, maxZ: -Infinity };
      components.set(root, info);
    }
    info.tris.push(t);
    for (let corner = 0; corner < 3; corner += 1) {
      const v = index.getX(t * 3 + corner);
      const x = position.getX(v);
      const y = position.getY(v);
      const z = position.getZ(v);
      info.minX = Math.min(info.minX, x);
      info.maxX = Math.max(info.maxX, x);
      info.minY = Math.min(info.minY, y);
      info.maxY = Math.max(info.maxY, y);
      info.minZ = Math.min(info.minZ, z);
      info.maxZ = Math.max(info.maxZ, z);
    }
  }
  return components;
}

/* Rewrite a geometry's index without the given triangles, then
   refresh its bounds. No-ops when nothing, or everything, is
   removed. */
function rewriteIndexExcluding(
  geometry: THREE.BufferGeometry,
  removeTris: ReadonlySet<number>,
): void {
  const index = geometry.getIndex();
  if (!index || removeTris.size === 0) return;
  const triCount = index.count / 3;
  if (removeTris.size >= triCount) return;
  const IndexCtor = index.array instanceof Uint32Array ? Uint32Array : Uint16Array;
  const kept = new IndexCtor(index.count - removeTris.size * 3);
  let out = 0;
  for (let t = 0; t < triCount; t += 1) {
    if (removeTris.has(t)) continue;
    for (let corner = 0; corner < 3; corner += 1) kept[out++] = index.getX(t * 3 + corner);
  }
  geometry.setIndex(new THREE.BufferAttribute(kept, 1));
  if (geometry.groups.length > 0) geometry.groups[0].count = kept.length;
  geometry.computeBoundingSphere();
  geometry.computeBoundingBox();
}

/* Delete, from every mesh in a group, the connected components
   fully inside a model-space box. When onlyPropsMesh is set, only
   the props mesh (the cart's loose objects) is edited, so the
   merged mugs mesh is never touched. */
function deleteComponentsInBox(
  group: THREE.Group,
  box: ComponentBox,
  onlyPropsMesh: boolean,
): void {
  group.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (onlyPropsMesh) {
      const material = mesh.material as THREE.MeshStandardMaterial | undefined;
      if (!mesh.name.includes("Top") && !(material?.name ?? "").includes("props")) return;
    }
    const geometry = mesh.geometry;
    const index = geometry.getIndex();
    const position = geometry.getAttribute("position");
    if (!index || !position || position.count === 0) return;
    const removeTris = new Set<number>();
    for (const info of collectMeshComponents(index, position).values()) {
      if (
        info.minX >= box.minX && info.maxX <= box.maxX &&
        info.minY >= box.minY && info.maxY <= box.maxY &&
        info.minZ >= box.minZ && info.maxZ <= box.maxZ
      ) {
        for (const tri of info.tris) removeTris.add(tri);
      }
    }
    rewriteIndexExcluding(geometry, removeTris);
  });
}

function coverFit(texture: THREE.Texture, planeAspect: number): void {
  const image = texture.image as HTMLImageElement;
  const imageAspect = image.width / image.height;
  if (imageAspect > planeAspect) {
    texture.repeat.set(planeAspect / imageAspect, 1);
    texture.offset.set((1 - texture.repeat.x) / 2, 0);
  } else {
    texture.repeat.set(1, imageAspect / planeAspect);
    texture.offset.set(0, (1 - texture.repeat.y) / 2);
  }
}

export class RoomScene {
  readonly group = new THREE.Group();
  readonly slots: WallSlot[] = [];
  private chair: THREE.Group | null = null;
  private cart: THREE.Group | null = null;
  private readonly cartCounter = new THREE.Group();
  private readonly loader = new GLTFLoader();
  private readonly textures = new THREE.TextureLoader();
  private readonly textureCache = new Map<string, THREE.Texture>();
  private frameHex = "#171717";
  private hasMat = true;
  private matBorderM = 0.05;

  constructor(scene: THREE.Scene) {
    scene.add(this.group);
    this.buildRoom();
    this.buildSlots();
  }

  private buildRoom(): void {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 6),
      new THREE.MeshStandardMaterial({ color: "#cfc4b0", roughness: 0.95 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -0.2);
    floor.receiveShadow = true;
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 2.3),
      new THREE.MeshStandardMaterial({ color: "#9a938a", roughness: 1 }),
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0.1, 0.005, -0.35);
    rug.receiveShadow = true;
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 2.75, .04),
      new THREE.MeshStandardMaterial({ color: "#efe8dc", roughness: 0.95 }),
    );
    wall.name = "studio-wall";
    wall.position.set(0, 1.375, WALL_Z - .02);
    wall.receiveShadow = true;
    this.group.add(floor, rug, wall);
  }

  private buildSlots(): void {
    for (let id = 0; id < 6; id += 1) this.createSlot(id);
    this.applyPrintOptions({ hasMat: true, matBorderM: 0.05, frameHex: "#171717" });
  }

  /* The wall grows with what is hung on it: a packet can hold more
     prints than the classic six frames, so slots are created on demand
     instead of capping the wall at a fixed count. */
  ensureSlots(count: number): void {
    while (this.slots.length < count) this.createSlot(this.slots.length);
  }

  private createSlot(id: number): void {
    const home = new THREE.Vector3(0, 1.8, WALL_Z + 0.02);
    const start = new THREE.Vector3(0, 0.35, 1.4);
    const group = new THREE.Group();
    group.position.copy(start);
        /* Dark backing rim: the white frame is 1.06:1 against the wall
           and vanishes without a separating edge. The rim shows as a
           thin dark outline around every frame, most of all the white. */
        const backing = new THREE.Mesh(
          new THREE.PlaneGeometry(1, 1),
          new THREE.MeshStandardMaterial({ color: "#6b6156", roughness: 1, transparent: true, opacity: 0 }),
        );
        backing.position.z = -0.004;
        const frameMat = new THREE.MeshStandardMaterial({ color: "#f2efe9", roughness: 0.6, transparent: true, opacity: 0 });
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.012), frameMat);
        /* No shadow casting: the high key light threw each frame's
           shadow onto the wall as a detached tan slab below the frame,
           reading as a floating artifact. Furniture keeps its shadows. */
        frame.castShadow = false;
        const mat = new THREE.Mesh(
          new THREE.PlaneGeometry(1, 1),
          new THREE.MeshStandardMaterial({ color: "#faf5ea", roughness: 0.9, transparent: true, opacity: 0 }),
        );
        mat.position.z = 0.007;
        const printMat = new THREE.MeshStandardMaterial({ roughness: 0.85, transparent: true, opacity: 0 });
        const printMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), printMat);
        printMesh.position.z = 0.009;
    group.add(backing, frame, mat, printMesh);
    group.userData.slotId = id;
    this.group.add(group);
    this.slots.push({
      id, group, printMesh, frameMesh: frame, matMesh: mat, backingMesh: backing, frameMat, printMat,
      artworkId: null, printWIn: 4, printHIn: 6, home, start,
      pinned: false, fadingOut: false, freePosition: null, requestSeq: 0, tween: null,
    });
  }

  /* Apply the shared frame/mat options and resize every frame to its
     own slot's print size, re-spacing the slot grid from the largest
     frame so frames never overlap. Freely dragged frames keep their
     dragged positions. */
  applyPrintOptions(options: PrintOptions): void {
    this.frameHex = options.frameHex;
    this.hasMat = options.hasMat;
    this.matBorderM = options.matBorderM;
    this.layoutSlots();
  }

  private layoutSlots(): void {
    const matBorder = this.hasMat ? this.matBorderM : 0;
    const frameSize = (slot: WallSlot): { w: number; h: number } => ({
      w: slot.printWIn * 0.0254 + 2 * matBorder + 2 * FRAME_WIDTH,
      h: slot.printHIn * 0.0254 + 2 * matBorder + 2 * FRAME_WIDTH,
    });
    /* Grid cells go to the slots that hold artwork, in slot order, so
       the wall packs tightly however many prints are hung: the classic
       3 by 2 for six or fewer, wider grids beyond that, with rows
       compressed when a tall stack would outgrow the wall. */
    const hung = this.slots.filter((s) => s.artworkId !== null);
    const sized = hung.length ? hung : this.slots;
    const maxFrameW = Math.max(...sized.map((s) => frameSize(s).w));
    const maxFrameH = Math.max(...sized.map((s) => frameSize(s).h));
    const n = hung.length;
    const colCount = n <= 3 ? Math.max(n, 1) : n <= 6 ? 3 : n <= 12 ? 4 : 5;
    const rowCount = Math.max(1, Math.ceil(n / colCount));
    const colStep = Math.max(maxFrameW + 0.08, n <= 6 ? 0.42 : 0);
    let rowStep = Math.max(maxFrameH + 0.06, n <= 6 ? 0.47 : 0);
    if (rowCount > 1 && maxFrameH + (rowCount - 1) * rowStep > 2.2) {
      rowStep = Math.max(maxFrameH + 0.03, (2.2 - maxFrameH) / (rowCount - 1));
    }
    const blockH = maxFrameH + (rowCount - 1) * rowStep;
    const centreY = n <= 6 ? 1.8 : 1.5;
    const topCentreY = centreY + blockH / 2 - maxFrameH / 2;
    hung.forEach((slot, index) => {
      const row = Math.floor(index / colCount);
      const inRow = Math.min(colCount, n - row * colCount);
      const col = index % colCount;
      slot.home.set((col - (inRow - 1) / 2) * colStep, topCentreY - row * rowStep, WALL_Z + 0.02);
    });
    for (const slot of this.slots) {
      const printW = slot.printWIn * 0.0254;
      const printH = slot.printHIn * 0.0254;
      const { w: frameW, h: frameH } = frameSize(slot);
      slot.backingMesh.scale.set(frameW + 0.01, frameH + 0.01, 1);
      slot.frameMesh.scale.set(frameW, frameH, 1);
      slot.matMesh.scale.set(printW + 2 * matBorder, printH + 2 * matBorder, 1);
      slot.matMesh.visible = this.hasMat;
      slot.printMesh.scale.set(printW, printH, 1);
      slot.frameMat.color.set(this.frameHex);
      if (slot.printMat.map) coverFit(slot.printMat.map, printW / printH);
      if (slot.pinned && !slot.freePosition) {
        slot.group.position.copy(slot.home);
      }
    }
  }

  private async loadTexture(artwork: RoomArtwork): Promise<THREE.Texture> {
    const cached = this.textureCache.get(artwork.id);
    if (cached) return cached;
    const texture = await this.loaderTexture(artwork.image);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    this.textureCache.set(artwork.id, texture);
    return texture;
  }

  /* Size a slot from its artwork: the stated print size when one is
     given, otherwise the loaded texture's aspect at a 6 in long edge,
     so the frame follows the image instead of a default label. A
     stated size keeps its dimensions but follows the image's own
     orientation: a landscape photograph sold as a 10 by 15 print hangs
     in a landscape frame, not a portrait one. */
  private sizeSlotFromTexture(slot: WallSlot, artwork: RoomArtwork, texture: THREE.Texture): void {
    if (artwork.wIn && artwork.hIn) {
      let w = artwork.wIn;
      let h = artwork.hIn;
      const image = texture.image as HTMLImageElement | undefined;
      const aspect = image ? image.width / image.height : NaN;
      if (Number.isFinite(aspect) && aspect > 0 && ((w > h && aspect < 1) || (w < h && aspect > 1))) {
        [w, h] = [h, w];
      }
      slot.printWIn = w;
      slot.printHIn = h;
      return;
    }
    const image = texture.image as HTMLImageElement | undefined;
    const aspect = image ? image.width / image.height : NaN;
    if (Number.isFinite(aspect) && aspect > 0) {
      slot.printHIn = 6;
      slot.printWIn = 6 * aspect;
    }
  }

  private loaderTexture(url: string): Promise<THREE.Texture> {
    return new Promise((resolve, reject) => {
      this.textures.load(url, resolve, undefined, reject);
    });
  }

  async setSlotArtwork(slotId: number, artwork: RoomArtwork | null, animate: boolean): Promise<void> {
    const slot = this.slots[slotId];
    if (!slot) return;
    /* Assign synchronously and guard the texture load with a sequence
       number: a fade-out or re-assignment issued while a texture is
       loading must not be overwritten by the stale load finishing, and
       a pending fade-out must not clear a just re-added artwork. */
    const seq = ++slot.requestSeq;
    slot.artworkId = artwork?.id ?? null;
    if (artwork === null) slot.freePosition = null;
    if (artwork) {
      slot.fadingOut = false;
      slot.tween = null;
      let texture: THREE.Texture;
      try {
        texture = await this.loadTexture(artwork);
      } catch (error) {
        if (seq === slot.requestSeq) {
          slot.artworkId = null;
          slot.printMat.map = null;
          slot.printMat.needsUpdate = true;
          this.setSlotOpacity(slot, 0);
        }
        throw error;
      }
      if (seq !== slot.requestSeq || slot.artworkId !== artwork.id) return;
      this.sizeSlotFromTexture(slot, artwork, texture);
      slot.printMat.map = texture;
      slot.printMat.needsUpdate = true;
      this.layoutSlots();
    } else {
      slot.printMat.map = null;
      slot.printMat.needsUpdate = true;
    }
    if (animate) {
      slot.pinned = true;
      slot.tween = { t: 0, duration: 0.7, from: slot.start.clone(), pending: slot.artworkId };
    } else {
      slot.pinned = true;
      slot.group.position.copy(this.targetPosition(slot));
      this.setSlotOpacity(slot, 1);
    }
  }

  /* A freely moved frame keeps its dragged position; otherwise it
     returns to its wall slot. Wall bounds, in metres, from the wall size. */
  targetPosition(slot: WallSlot): THREE.Vector3 {
    return slot.freePosition ?? slot.home;
  }

  setFreePosition(slotId: number, x: number, y: number): void {
    const slot = this.slots[slotId];
    if (!slot || !slot.artworkId) return;
    const clamped = new THREE.Vector3(
      Math.min(2.68, Math.max(-2.68, x)),
      Math.min(2.6, Math.max(0.15, y)),
      WALL_Z + 0.02,
    );
    slot.freePosition = clamped;
    slot.pinned = true;
    slot.group.position.copy(clamped);
    this.setSlotOpacity(slot, 1);
  }

  /* Snap one hung frame back to its grid slot, cancelling any free
     drag or fly-in tween. */
  alignSlot(slotId: number): boolean {
    const slot = this.slots[slotId];
    if (!slot || !slot.artworkId || slot.fadingOut) return false;
    slot.freePosition = null;
    slot.tween = null;
    slot.pinned = true;
    slot.group.position.copy(slot.home);
    slot.group.scale.setScalar(1);
    this.setSlotOpacity(slot, 1);
    return true;
  }

  private setSlotOpacity(slot: WallSlot, opacity: number): void {
    slot.group.traverse((child) => {
      const mesh = child as THREE.Mesh;
      const material = mesh.material as THREE.MeshStandardMaterial | undefined;
      if (material) material.opacity = opacity;
    });
  }

  /* Drop a frame straight down and fade it, then clear it. The
     wall state is already empty by the time this finishes. */
  clearSlot(slotId: number): void {
    const slot = this.slots[slotId];
    if (!slot || !slot.artworkId || slot.fadingOut) return;
    slot.requestSeq += 1;
    slot.fadingOut = true;
    slot.pinned = false;
    slot.tween = { t: 0, duration: 0.45, from: slot.group.position.clone(), pending: null };
  }

  update(dt: number): void {
    for (const slot of this.slots) {
      if (!slot.tween) continue;
      slot.tween.t += dt / slot.tween.duration;
      if (slot.fadingOut) {
        const t = clamp01(slot.tween.t);
        slot.group.position.copy(slot.tween.from);
        slot.group.position.y -= 2.5 * t * t;
        this.setSlotOpacity(slot, 1 - t);
        if (slot.tween.t >= 1) {
          slot.artworkId = null;
          slot.freePosition = null;
          slot.printMat.map = null;
          slot.printMat.needsUpdate = true;
          slot.printWIn = 4;
          slot.printHIn = 6;
          slot.fadingOut = false;
          slot.tween = null;
          slot.group.position.copy(slot.start);
          this.setSlotOpacity(slot, 0);
          this.layoutSlots();
        }
        continue;
      }
      const t = easeOutBack(clamp01(slot.tween.t));
      slot.group.position.lerpVectors(slot.tween.from, this.targetPosition(slot), t);
      this.setSlotOpacity(slot, clamp01(slot.tween.t));
      if (slot.tween.t >= 1) {
        slot.group.position.copy(this.targetPosition(slot));
        this.setSlotOpacity(slot, 1);
        slot.tween = null;
      }
    }
  }

  dispose(): void {
    this.textureCache.forEach((texture) => texture.dispose());
    this.textureCache.clear();
    this.group.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.geometry?.dispose();
        const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(material)) material.forEach((m) => m.dispose());
        else material?.dispose();
      }
    });
  }

  private centreOnFloor(model: THREE.Group): THREE.Group {
    const wrapper = new THREE.Group();
    const box = new THREE.Box3().setFromObject(model);
    const centre = box.getCenter(new THREE.Vector3());
    model.position.set(-centre.x, -box.min.y, -centre.z);
    wrapper.add(model);
    return wrapper;
  }

  /* Remove all but one mug from the coffee cart model. The mugs are
     one merged mesh, so this deletes the triangles of the connected
     component with the largest footprint (the mug lying on its side)
     plus two further standing mugs, keeping only the most central
     one, together with each removed mug's handle and base discs,
     which share its footprint. */
  private pruneExtraMugs(cart: THREE.Group): void {
    const candidates: THREE.Mesh[] = [];
    cart.traverse((child) => {
      const mesh = child as THREE.Mesh;
      const material = mesh.material as THREE.MeshStandardMaterial | undefined;
      if (mesh.isMesh && (mesh.name.includes("Mug") || material?.name.includes("mugs"))) candidates.push(mesh);
    });
    const mugs = candidates[0];
    if (!mugs) return;
    const geometry = mugs.geometry;
    const index = geometry.getIndex();
    const position = geometry.getAttribute("position");
    if (!index || !position || position.count === 0) return;
    const components = collectMeshComponents(index, position);
    const vertexOf = (tri: number, corner: number): number => index.getX(tri * 3 + corner);
    const centroidOf = (info: MeshComponent): { cx: number; cz: number } => {
      let sx = 0;
      let sz = 0;
      let count = 0;
      for (const tri of info.tris) {
        for (let corner = 0; corner < 3; corner += 1) {
          const v = vertexOf(tri, corner);
          sx += position.getX(v);
          sz += position.getZ(v);
          count += 1;
        }
      }
      return { cx: sx / Math.max(1, count), cz: sz / Math.max(1, count) };
    };
    const areaOf = (info: MeshComponent): number => (info.maxX - info.minX) * (info.maxZ - info.minZ);
    const bodies = [...components.values()].filter((info) => info.tris.length >= 200);
    if (bodies.length === 0) return;
    const fallen = bodies.reduce((a, b) => (areaOf(b) > areaOf(a) ? b : a));
    if (areaOf(fallen) < 0.018) return;
    /* Keep the remaining body closest to the centre of the group. */
    const mean = bodies.reduce(
      (acc, info) => {
        const c = centroidOf(info);
        return { cx: acc.cx + c.cx / bodies.length, cz: acc.cz + c.cz / bodies.length };
      },
      { cx: 0, cz: 0 },
    );
    let keep: MeshComponent | null = null;
    let keepDistance = Infinity;
    for (const info of bodies) {
      if (info === fallen) continue;
      const c = centroidOf(info);
      const distance = Math.hypot(c.cx - mean.cx, c.cz - mean.cz);
      if (distance < keepDistance) {
        keepDistance = distance;
        keep = info;
      }
    }
    const targets = bodies.filter((info) => info !== keep);
    const pad = 0.03;
    const removeTris = new Set<number>();
    for (const target of targets) {
      for (const info of components.values()) {
        const c = centroidOf(info);
        if (c.cx >= target.minX - pad && c.cx <= target.maxX + pad && c.cz >= target.minZ - pad && c.cz <= target.maxZ + pad) {
          for (const tri of info.tris) removeTris.add(tri);
        }
      }
    }
    rewriteIndexExcluding(geometry, removeTris);
  }

  /* Remove the blue tray (an open tub) from the cart's lower rack.
     Measured from the asset, the tub's shells sit at x 0.04–0.56,
     y 0.23–0.40, z -0.12–0.49, with rim pieces at y 0.38–0.40 in the
     same footprint. The tray is deleted by connected component:
     every component fully inside the tray box goes, so the rack
     slats (which span the full cart width) and the legs (which span
     the full height) survive. The asset file is unchanged. */
  private removeLowerTray(cart: THREE.Group): void {
    deleteComponentsInBox(cart, { minX: -0.06, maxX: 0.64, minY: 0.2, maxY: 0.42, minZ: -0.18, maxZ: 0.54 }, false);
  }

  private shadowify(group: THREE.Group): void {
    group.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
  }

  /* Remove exactly one of the two identical blue jars from the cart
     top, keeping the other. Measured from the asset, each jar is a
     blue body with a red lid, rim, and top in one footprint; the
     removed jar sits at x 0.32–0.48, y 1.06–1.25, z -0.15–0.01.
     Only components fully inside that box, in the props mesh, are
     deleted, so the remaining jar, the kept mug, and the teacup
     survive. The asset file is unchanged. */
  private removeOneJar(cart: THREE.Group): void {
    deleteComponentsInBox(cart, { minX: 0.31, maxX: 0.49, minY: 1.05, maxY: 1.26, minZ: -0.16, maxZ: 0.02 }, true);
  }

  /* Remove the front-right coffee pot (carafe) from the coffee maker,
     keeping the front-left and back pots. Measured from the asset,
     the three pots share one component pattern; the circled pot's
     parts — body, base, lid, and the handle reaching to z 0.42 —
     all sit inside x -0.27–0.00, y 1.05–1.40, z 0.10–0.44, while the
     counter plate and the maker's back panel span past that box and
     survive the full-containment test. The asset file is unchanged. */
  private removeFrontPot(cart: THREE.Group): void {
    deleteComponentsInBox(cart, { minX: -0.27, maxX: 0, minY: 1.05, maxY: 1.4, minZ: 0.1, maxZ: 0.44 }, true);
  }

  async loadFurniture(): Promise<void> {
    const chair = await this.loader.loadAsync("/models/mid-century-lounge-chair/mid_century_lounge_chair.gltf");
    const cart = await this.loader.loadAsync("/models/coffee-cart/CoffeeCart_01.gltf");
    this.pruneExtraMugs(cart.scene);
    this.removeLowerTray(cart.scene);
    this.removeOneJar(cart.scene);
    this.removeFrontPot(cart.scene);
    // Remove the coffee-filter box beside the new can, including all its faces.
    deleteComponentsInBox(cart.scene, { minX: .38, maxX: .615, minY: 1.05, maxY: 1.135, minZ: .025, maxZ: .26 }, true);
    this.chair = this.centreOnFloor(chair.scene);
    this.chair.position.set(-1.05, 0, -0.45);
    this.chair.rotation.y = 0.45;
    this.cart = this.centreOnFloor(cart.scene);
    this.cart.scale.setScalar(0.8);
    this.cart.position.set(1.05, 0, -0.55);
    this.cart.rotation.y = -0.3;
    this.shadowify(this.chair);
    this.shadowify(this.cart);
    this.group.add(this.chair, this.cart);
    this.cartCounter.name = "coffee-cart-counter";
    // Original asset coordinates, before its floor centering and 0.8 scale.
    this.cartCounter.position.set(0, 1.057, 0);
    cart.scene.add(this.cartCounter);
    await this.loadCounterProps().catch(error => console.error("Cart props could not load", error));
  }

  private async loadCounterProps(): Promise<void> {
    const results = await Promise.allSettled([
      this.loader.loadAsync("/models/tea-set/tea_set_01.gltf"),
      this.loader.loadAsync("/models/long-life-food/long_life_food_1k.gltf"),
      this.loader.loadAsync("/models/carved-wooden-plate/carved_wooden_plate_1k.gltf"),
      this.loader.loadAsync("/models/croissant/croissant_1k.gltf"),
      this.loader.loadAsync("/models/apple/food_apple_01_1k.gltf"),
    ]);
    if (results[0].status === "fulfilled") {
      const plate = results[0].value.scene.getObjectByName("tea_set_01_plate_large_circular_03");
      if (!plate) throw new Error("Poly Haven plate missing");
      plate.removeFromParent();
      plate.name = "cake-plate";
      this.fitCounterProp(plate, .21, new THREE.Vector3(.26, .001, .33));
      this.cartCounter.add(plate);
      this.cartCounter.updateWorldMatrix(true, true);
      const ray = new THREE.Raycaster(
        this.cartCounter.localToWorld(new THREE.Vector3(.26, .2, .33)),
        new THREE.Vector3(0, -1, 0),
      );
      const contact = ray.intersectObject(plate, true)[0];
      if (!contact) throw new Error("Cake plate has no supporting surface");
      this.cartCounter.userData.cakeSurface = this.cartCounter.worldToLocal(contact.point).y + .0002;
    } else console.error("Plate could not load", results[0].reason);
    if (results[1].status === "fulfilled") {
      const food = results[1].value.scene;
      for (const [name, x, z] of [
        ["long_life_food_milk", .56, -.07],
        ["long_life_food_beans", .58, .18],
      ] as const) {
        const object = food.getObjectByName(name);
        if (!object) throw new Error(`Poly Haven prop missing: ${name}`);
        object.removeFromParent();
        object.position.set(0, 0, 0);
        const bounds = new THREE.Box3().setFromObject(object);
        const centre = bounds.getCenter(new THREE.Vector3());
        object.position.set(x - centre.x, -bounds.min.y, z - centre.z);
        this.cartCounter.add(object);
      }
    } else console.error("Milk and can could not load", results[1].reason);
    if (results[2].status === "fulfilled" && results[3].status === "fulfilled") {
      const plate = results[2].value.scene;
      plate.name = "croissant-plate";
      this.fitCounterProp(plate, .17, new THREE.Vector3(.46, .001, .36));
      this.cartCounter.add(plate);
      this.cartCounter.updateWorldMatrix(true, true);
      const ray = new THREE.Raycaster(
        this.cartCounter.localToWorld(new THREE.Vector3(.46, .2, .36)),
        new THREE.Vector3(0, -1, 0),
      );
      const contact = ray.intersectObject(plate, true)[0];
      if (!contact) throw new Error("Wooden plate has no supporting surface");
      const supportHeight = this.cartCounter.worldToLocal(contact.point).y;
      const croissant = results[3].value.scene;
      croissant.name = "cart-croissant";
      this.fitCounterProp(croissant, .135, new THREE.Vector3(.46, supportHeight + .0002, .36));
      this.cartCounter.add(croissant);
    } else console.error("Croissant and wooden plate could not load");
    if (results[4].status === "fulfilled") {
      const apple = results[4].value.scene;
      apple.name = "cart-apple";
      this.fitCounterProp(apple, .085, new THREE.Vector3(.42, .001, -.05));
      this.cartCounter.add(apple);
    } else console.error("Apple could not load", results[4].reason);
  }

  private fitCounterProp(object: THREE.Object3D, width: number, position: THREE.Vector3): void {
    const size = new THREE.Box3().setFromObject(object).getSize(new THREE.Vector3());
    object.scale.multiplyScalar(width / Math.max(size.x, size.z));
    const bounds = new THREE.Box3().setFromObject(object);
    const centre = bounds.getCenter(new THREE.Vector3());
    object.position.add(new THREE.Vector3(position.x - centre.x, position.y - bounds.min.y, position.z - centre.z));
  }
}
