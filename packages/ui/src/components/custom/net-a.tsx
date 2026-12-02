/**
 * Custom (no equivalente en shadcn). `components/custom/` — fuera del catálogo CLI.
 * net-a. Red de puntos. El puntero desplaza las capas; no gira la cámara.
 * El color del efecto vive en el shader; el contenedor solo usa tokens semánticos.
 */
import * as React from "react";
import { cn } from "#lib/utils";
import { obtainWebGL2, releaseWebGL2 } from "./webgl2";

const VERT = `#version 300 es
void main() {
  vec2 verts[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
  gl_Position = vec4(verts[gl_VertexID], 0.0, 1.0);
}
`;

const FRAG = `#version 300 es
precision highp float;

uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_mouse;

out vec4 fragColor;

#define S(a, b, t) smoothstep(a, b, x)

float sd_segment(vec2 p, vec2 a, vec2 b)
{
    vec2 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    return length(pa - ba * h);
}

float hash21(vec2 p) {
    p = fract(p * vec2(131.088, 237.068));
    p += dot(p, p + 34.5);
    return fract(p.x * p.y);
}

vec2 hash22(vec2 p) {
    float n = hash21(p);
    return vec2(n, fract(n * 321.324));
}

vec2 get_pos(vec2 id) {
    vec2 n = hash22(id);
    n = sin(n * u_time);
    vec2 p = n * 0.5 + 0.5 + id;
    return p;
}

float line(vec2 p, vec2 p1, vec2 p2) {
    float d = sd_segment(p, p1,  p2);
    return smoothstep(0.015, 0.0, d) * smoothstep(1.2, 0.8, length(p1 - p2));
}

float layer(vec2 uv) {
    vec2 gv = fract(uv);

    vec2 id = floor(uv);
    vec2 p[9];
    int I = 0;

    float c = 0.0;
    for (float i = -1.0; i < 1.1; i++) {
        for (float j = -1.0; j < 1.1; j++) {
            vec2 offset = vec2(i, j);
            vec2 _id = id + offset;
            vec2 pp = get_pos(_id);
            p[I++] = pp;
            float d = length(uv - pp);
            float c0 = 0.01 / d;
            c += c0 * smoothstep(0.9, 0.3, d);
        }
    }

    float d = length(uv - p[4]) - 0.03;

    c += line(uv, p[0], p[4]);
    c += line(uv, p[1], p[4]);
    c += line(uv, p[2], p[4]);
    c += line(uv, p[3], p[4]);
    c += line(uv, p[5], p[4]);
    c += line(uv, p[6], p[4]);
    c += line(uv, p[7], p[4]);
    c += line(uv, p[8], p[4]);

    c += line(uv, p[1], p[3]);
    c += line(uv, p[1], p[5]);
    c += line(uv, p[3], p[7]);
    c += line(uv, p[5], p[7]);
    return c;
}

mat2 rotate_2d(float angle)
{
    float s = sin(angle);
    float c = cos(angle);
    return mat2(c, -s, s, c);
}

void main()
{
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution) / min(u_resolution.x, u_resolution.y);
    float s = 1.0 / 5.0;
    float c= 0.0;
    uv *= rotate_2d(u_time * 0.15);

    vec2 m = u_mouse.xy / u_resolution;
    m -= 0.5;
    m.x *= u_resolution.x / u_resolution.y;
    for (float i = 0.0; i < 1.0; i+= s) {
        float depth = fract(i - u_time * 0.2);
        float scale = mix(0.4, 8.0, depth);
        float c0 = layer(uv * scale + i * 15.0 + m);
        c += c0 * smoothstep(0.0, 0.2, depth) * smoothstep(1.0, 0.8, depth);
    }

    vec3 col = sin(vec3(0.5, 0.7, 0.9) * u_time) * 0.5 + vec3(0.7, 0.2, 0.8);
    fragColor = vec4(col * c, 1.0);
}
`;

/**
 * La red es 2D: se dibuja a píxeles de pantalla para que el trazo no se escale.
 * El tope evita un buffer enorme en pantallas muy grandes.
 */
const MAX_EDGE = 1920;
const MAX_DPR = 2;

function compile(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("No se pudo crear el shader.");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) ?? "shader";
    gl.deleteShader(shader);
    throw new Error(log);
  }
  return shader;
}

function linkProgram(gl: WebGL2RenderingContext): WebGLProgram {
  const program = gl.createProgram();
  if (!program) throw new Error("No se pudo crear el programa.");
  const vert = compile(gl, gl.VERTEX_SHADER, VERT);
  const frag = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  gl.deleteShader(vert);
  gl.deleteShader(frag);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program) ?? "link";
    gl.deleteProgram(program);
    throw new Error(log);
  }
  return program;
}

function fitBuffer(canvas: HTMLCanvasElement) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
  let width = Math.max(1, Math.round(rect.width * dpr));
  let height = Math.max(1, Math.round(rect.height * dpr));
  const long = Math.max(width, height);
  if (long > MAX_EDGE) {
    const scale = MAX_EDGE / long;
    width = Math.max(1, Math.round(width * scale));
    height = Math.max(1, Math.round(height * scale));
  }
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
}

type Pointer = { x: number; y: number; tx: number; ty: number };

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

const NetA = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  (
    {
      className,
      tabIndex,
      onPointerDown,
      onPointerMove,
      onPointerLeave,
      onPointerCancel,
      onBlur,
      onKeyDown,
      ...props
    },
    ref,
  ) => {
    const canvasRef = React.useRef<HTMLCanvasElement>(null);
    const pointerRef = React.useRef<Pointer>({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 });
    const kickRef = React.useRef<(() => void) | null>(null);
    const [error, setError] = React.useState<string | null>(null);

    function aim(target: HTMLDivElement, clientX: number, clientY: number) {
      const rect = target.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const pointer = pointerRef.current;
      pointer.tx = clamp01((clientX - rect.left) / rect.width);
      pointer.ty = clamp01((rect.bottom - clientY) / rect.height);
      kickRef.current?.();
    }

    function restPointer() {
      const pointer = pointerRef.current;
      pointer.tx = 0.5;
      pointer.ty = 0.5;
      kickRef.current?.();
    }

    React.useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const gl = obtainWebGL2(canvas);
      if (!gl) {
        setError("No se pudo crear el contexto WebGL2. Recarga la página.");
        return;
      }

      let program: WebGLProgram;
      try {
        program = linkProgram(gl);
      } catch (cause) {
        releaseWebGL2(gl);
        const detail = cause instanceof Error ? cause.message : "shader";
        setError(detail);
        return;
      }

      setError(null);

      let frame = 0;
      let stopped = false;

      const onLost = (event: Event) => {
        event.preventDefault();
        stopped = true;
        setError("El efecto se detuvo: la GPU no pudo terminar el shader.");
      };
      canvas.addEventListener("webglcontextlost", onLost);

      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      const resolution = gl.getUniformLocation(program, "u_resolution");
      const time = gl.getUniformLocation(program, "u_time");
      const mouse = gl.getUniformLocation(program, "u_mouse");
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const started = performance.now();

      const draw = (now: number) => {
        if (stopped) return;
        const pointer = pointerRef.current;
        const factor = reduced ? 1 : 0.12;
        pointer.x += (pointer.tx - pointer.x) * factor;
        pointer.y += (pointer.ty - pointer.y) * factor;
        if (Math.abs(pointer.tx - pointer.x) < 0.001) pointer.x = pointer.tx;
        if (Math.abs(pointer.ty - pointer.y) < 0.001) pointer.y = pointer.ty;
        fitBuffer(canvas);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.useProgram(program);
        gl.uniform2f(resolution, canvas.width, canvas.height);
        gl.uniform1f(time, reduced ? 8 : (now - started) / 1000);
        gl.uniform2f(mouse, pointer.x * canvas.width, pointer.y * canvas.height);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        const settling = pointer.x !== pointer.tx || pointer.y !== pointer.ty;
        if (document.visibilityState === "visible" && (!reduced || settling)) {
          frame = requestAnimationFrame(draw);
        }
      };

      const kick = () => {
        if (stopped) return;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(draw);
      };
      kickRef.current = kick;

      const onVisible = () => {
        if (reduced || document.visibilityState !== "visible") return;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(draw);
      };

      frame = requestAnimationFrame(draw);
      document.addEventListener("visibilitychange", onVisible);
      const observer = new ResizeObserver(() => {
        if (reduced) draw(started);
      });
      observer.observe(canvas);

      return () => {
        stopped = true;
        cancelAnimationFrame(frame);
        document.removeEventListener("visibilitychange", onVisible);
        canvas.removeEventListener("webglcontextlost", onLost);
        observer.disconnect();
        kickRef.current = null;
        gl.deleteVertexArray(vao);
        gl.deleteProgram(program);
        releaseWebGL2(gl);
      };
    }, []);

    return (
      <div
        ref={ref}
        {...props}
        tabIndex={tabIndex ?? 0}
        aria-label="Red. El puntero o las flechas desplazan la red."
        className={cn(
          "relative size-full overflow-hidden bg-background touch-none outline-none focus-visible:ring-2 focus-visible:ring-ring",
          className,
        )}
        onPointerDown={(event) => {
          aim(event.currentTarget, event.clientX, event.clientY);
          onPointerDown?.(event);
        }}
        onPointerMove={(event) => {
          if (!(event.pointerType === "touch" && event.buttons === 0)) {
            aim(event.currentTarget, event.clientX, event.clientY);
          }
          onPointerMove?.(event);
        }}
        onPointerLeave={(event) => {
          restPointer();
          onPointerLeave?.(event);
        }}
        onPointerCancel={(event) => {
          restPointer();
          onPointerCancel?.(event);
        }}
        onBlur={(event) => {
          restPointer();
          onBlur?.(event);
        }}
        onKeyDown={(event) => {
          const pointer = pointerRef.current;
          const step = 0.12;
          let handled = true;
          switch (event.key) {
            case "ArrowLeft":
              pointer.tx = clamp01(pointer.tx - step);
              break;
            case "ArrowRight":
              pointer.tx = clamp01(pointer.tx + step);
              break;
            case "ArrowUp":
              pointer.ty = clamp01(pointer.ty + step);
              break;
            case "ArrowDown":
              pointer.ty = clamp01(pointer.ty - step);
              break;
            case "Escape":
            case "Home":
              pointer.tx = 0.5;
              pointer.ty = 0.5;
              break;
            default:
              handled = false;
          }
          if (handled) {
            event.preventDefault();
            kickRef.current?.();
          }
          onKeyDown?.(event);
        }}
      >
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 block h-full w-full"
          aria-hidden="true"
        />
        {error ? (
          <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-muted-foreground">
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);
NetA.displayName = "NetA";

export { NetA };
