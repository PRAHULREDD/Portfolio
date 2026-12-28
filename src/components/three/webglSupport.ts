/**
 * Cached WebGL probe that immediately frees its offscreen probe context so it
 * never holds an extra WebGL context slot alongside page scenes.
 */
let cachedSupport: boolean | null = null;

export function hasWebGLSupport(): boolean {
  if (cachedSupport !== null) return cachedSupport;
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
    cachedSupport = Boolean(gl);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return cachedSupport;
  } catch {
    cachedSupport = false;
    return false;
  }
}
