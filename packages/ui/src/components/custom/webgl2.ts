/**
 * Abrir y soltar el contexto. El navegador solo admite unos pocos a la vez;
 * si no se sueltan al desmontar, el siguiente getContext devuelve null.
 */
const ATTRIBUTES: WebGLContextAttributes = {
  alpha: false,
  antialias: false,
  depth: false,
  stencil: false,
};

export function obtainWebGL2(
  canvas: HTMLCanvasElement,
): WebGL2RenderingContext | null {
  try {
    return (
      canvas.getContext("webgl2", {
        ...ATTRIBUTES,
        powerPreference: "high-performance",
      }) ?? canvas.getContext("webgl2", ATTRIBUTES)
    );
  } catch {
    try {
      return canvas.getContext("webgl2", ATTRIBUTES);
    } catch {
      return null;
    }
  }
}

export function releaseWebGL2(gl: WebGL2RenderingContext) {
  gl.getExtension("WEBGL_lose_context")?.loseContext();
}
