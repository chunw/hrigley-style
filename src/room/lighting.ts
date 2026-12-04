import * as THREE from "three";

export interface LightingPreset {
  name: string;
  intensity: number;
  warmth: number;
  keyPosition: [number, number, number];
  background: string;
}

/* Warmth 0 is cool daylight, 1 is warm lamplight. */
export const LIGHTING_PRESETS: Record<string, LightingPreset> = {
  morning: { name: "Morning", intensity: 1.1, warmth: 0.35, keyPosition: [-2.5, 3.2, 2.5], background: "#000000" },
  afternoon: { name: "Afternoon", intensity: 1.35, warmth: 0.15, keyPosition: [0.5, 4.2, 2.0], background: "#000000" },
  evening: { name: "Evening", intensity: 0.75, warmth: 0.9, keyPosition: [2.8, 1.8, 1.6], background: "#000000" },
};

const COOL = new THREE.Color("#d7e4ff");
const WARM = new THREE.Color("#ffcf9e");

export class LightingRig {
  readonly key = new THREE.DirectionalLight(0xffffff, 1.2);
  private fill = new THREE.HemisphereLight(0xfff6e8, 0x2a251f, 0.9);
  private targetIntensity = 1.2;
  private targetWarmth = 0.3;
  private targetKey = new THREE.Vector3(0.5, 4.2, 2.0);
  private targetBackground = new THREE.Color("#000000");
  private presetBackground = new THREE.Color("#000000");
  intensity = 1.2;
  warmth = 0.3;

  constructor(scene: THREE.Scene) {
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    this.key.shadow.camera.left = -4;
    this.key.shadow.camera.right = 4;
    this.key.shadow.camera.top = 4;
    this.key.shadow.camera.bottom = -2;
    this.key.shadow.camera.far = 12;
    this.key.shadow.bias = -0.0004;
    this.key.position.set(0.5, 4.2, 2.0);
    scene.add(this.key, this.fill);
    const lamp = new THREE.PointLight(0xffd9a0, 6, 6, 1.8);
    lamp.position.set(2.2, 2.2, 0.6);
    scene.add(lamp);
  }

  applyPreset(preset: LightingPreset): void {
    this.targetIntensity = preset.intensity;
    this.targetWarmth = preset.warmth;
    this.targetKey.set(...preset.keyPosition);
    this.presetBackground.set(preset.background);
    this.targetBackground.set("#000000");
  }

  /* Page theme changes leave the showroom background black. */
  setLightTheme(_isLight: boolean, scene: THREE.Scene): void {
    this.targetBackground.set("#000000");
    if (scene.background instanceof THREE.Color) scene.background.copy(this.targetBackground);
  }

  setBrightness(value: number): void {
    this.targetIntensity = value;
  }

  setWarmth(value: number): void {
    this.targetWarmth = value;
  }

  update(scene: THREE.Scene, dt: number, reducedMotion: boolean): boolean {
    const step = reducedMotion ? 1 : Math.min(1, dt * 4);
    this.intensity += (this.targetIntensity - this.intensity) * step;
    this.warmth += (this.targetWarmth - this.warmth) * step;
    this.key.position.lerp(this.targetKey, step);
    const colour = COOL.clone().lerp(WARM, this.warmth);
    this.key.color.copy(colour);
    this.key.intensity = this.intensity;
    this.fill.intensity = 0.55 + this.intensity * 0.25;
    const bg = scene.background as THREE.Color | null;
    if (bg) bg.lerp(this.targetBackground, step);
    const backgroundSettling = bg !== null && Math.max(
      Math.abs(bg.r - this.targetBackground.r),
      Math.abs(bg.g - this.targetBackground.g),
      Math.abs(bg.b - this.targetBackground.b),
    ) > 0.001;
    return Math.abs(this.targetIntensity - this.intensity) > 0.01
      || Math.abs(this.targetWarmth - this.warmth) > 0.001
      || this.key.position.distanceTo(this.targetKey) > 0.01
      || backgroundSettling;
  }
}
