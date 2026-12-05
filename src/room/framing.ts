import type { PrintOptions, RoomScene } from "./room";

export interface FrameMaterial {
  id: string;
  en: string;
  zh: string;
  hex: string;
}

export const FRAME_MATERIALS: FrameMaterial[] = [
  { id: "white", en: "White", zh: "白色", hex: "#f2efe9" },
  { id: "black", en: "Black", zh: "黑色", hex: "#171717" },
  { id: "oak", en: "Oak", zh: "橡木", hex: "#d2b48c" },
];

export const DEFAULT_FRAME_ID = "white";
export const DEFAULT_MAT_WIDTH_CM = 0.5;
/* Mirrors FRAME_WIDTH in room.ts: frame moulding width on each side. */
export const FRAME_WIDTH_M = 0.019;

function trim1(inches: number): string {
  const rounded = Math.round(inches * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function framedDimsM(printWIn: number, printHIn: number, hasMat: boolean, matWidthCm: number): { widthM: number; heightM: number } {
  const extra = 2 * (hasMat ? matWidthCm / 100 : 0) + 2 * FRAME_WIDTH_M;
  return { widthM: printWIn * 0.0254 + extra, heightM: printHIn * 0.0254 + extra };
}

export function dimsTextIn(widthM: number, heightM: number): string {
  return `${trim1(widthM / 0.0254)} × ${trim1(heightM / 0.0254)} in`;
}

export function formatLengthCm(cmValue: number, zh: boolean): string {
  const num = trim1(cmValue / 2.54);
  return zh ? `${num} 英寸` : `${num} in`;
}

/* Unit-selectable formatting for pages that let the visitor pick one
   unit and use it everywhere (the room preview). Values are stored in
   centimetres; inches convert at 2.54. */
export type LengthUnit = "cm" | "in";

function trimCm(cmValue: number): string {
  const rounded = Math.round(cmValue * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function formatLengthUnit(cmValue: number, unit: LengthUnit, zh: boolean): string {
  return unit === "cm"
    ? `${trimCm(cmValue)}${zh ? " 厘米" : " cm"}`
    : `${trim1(cmValue / 2.54)}${zh ? " 英寸" : " in"}`;
}

export function dimsTextUnit(widthCm: number, heightCm: number, unit: LengthUnit, zh: boolean): string {
  return unit === "cm"
    ? `${trimCm(widthCm)} × ${trimCm(heightCm)}${zh ? " 厘米" : " cm"}`
    : `${trim1(widthCm / 2.54)} × ${trim1(heightCm / 2.54)}${zh ? " 英寸" : " in"}`;
}

export function applyPrintOptionsToScene(room: RoomScene, options: PrintOptions): void {
  room.applyPrintOptions(options);
}
