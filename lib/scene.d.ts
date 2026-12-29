export type SceneApi = {
  set(progress: number): void;
  go(progress: number, seconds?: number): void;
  dispose(): void;
};
export function mountScene(
  canvas: HTMLCanvasElement,
  opts?: { intro?: boolean; onProgress?: (p: number) => void },
): SceneApi | null;
