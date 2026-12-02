/**
 * Custom (no equivalente en shadcn). `components/custom/` — fuera del catálogo CLI.
 * via-a. Vía de luces. El puntero la dirige: a los lados gira, arriba acelera.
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
uniform vec2 u_steer;

out vec4 fragColor;

#define NUM 9.0

#define SCROLL 0.3
#define SPEED 0.5

float ncos(float x)
{
    return cos(x)/(.5+.4*abs(cos(x)));
}

void main() {
    vec2 fragCoord = gl_FragCoord.xy;
    vec2 s = (fragCoord*2.0-u_resolution.xy) / u_resolution.y;
    float v = (s.y+1.0)*(s.y+1.0)*0.25;
    s.y -= 1.2;
    s.x += u_steer.x * 0.55;
    float pace = 1.0 + u_steer.y * 0.85;
    float per = 2.0/abs(s.y);

    vec3 col = vec3(0);
    for(float z=0.0; z<1.0; z+=0.1)
    {
        float d = 1.0+0.4*z;
        vec2 p = vec2(s.x*d,s.y+d)*per;
        vec2 s = p;
        s.y += SCROLL * u_time * pace;
        vec2 c = s - 0.02*u_time*pace + sin(s*4.1+.01*u_time*pace);

        float shift = cos(z/.1);
        float wave = ncos(s.y)+ncos(s.y*0.6);
        s.x += shift+(wave)/(1.0+0.01*per*per);

        float w = s.x;
        float l = sin(s.y*.5+z/.1+SPEED*u_time*pace*sign(shift));
        col += exp(min(l,-l/.3/(1.+4.*w*w)))*
        mix(vec3(1,.2,.2), vec3(1,1,.9), tanh(shift/.1)*.5+.5)
        / (abs(w) + 0.01*per) * per;
    }
    col = tanh(col/2e1);
    fragColor = vec4(col*col,1.0);
}
`;

/**
 * Los trazos son finos. Se dibuja a píxeles de pantalla, con tope.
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

type Steer = { x: number; y: number; tx: number; ty: number };

function clampUnit(value: number) {
  return Math.min(1, Math.max(-1, value));
}

const ViaA = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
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
    const steerRef = React.useRef<Steer>({ x: 0, y: 0, tx: 0, ty: 0 });
    const kickRef = React.useRef<(() => void) | null>(null);
    const [error, setError] = React.useState<string | null>(null);

    function aim(target: HTMLDivElement, clientX: number, clientY: number) {
      const rect = target.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const steer = steerRef.current;
      steer.tx = clampUnit(((clientX - rect.left) / rect.width) * 2 - 1);
      steer.ty = clampUnit(((rect.bottom - clientY) / rect.height) * 2 - 1);
      kickRef.current?.();
    }

    function restSteer() {
      const steer = steerRef.current;
      steer.tx = 0;
      steer.ty = 0;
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
      const steerLocation = gl.getUniformLocation(program, "u_steer");
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const started = performance.now();

      const draw = (now: number) => {
        if (stopped) return;
        const steer = steerRef.current;
        const factor = reduced ? 1 : 0.12;
        steer.x += (steer.tx - steer.x) * factor;
        steer.y += (steer.ty - steer.y) * factor;
        if (Math.abs(steer.tx - steer.x) < 0.001) steer.x = steer.tx;
        if (Math.abs(steer.ty - steer.y) < 0.001) steer.y = steer.ty;
        fitBuffer(canvas);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.useProgram(program);
        gl.uniform2f(resolution, canvas.width, canvas.height);
        gl.uniform1f(time, reduced ? 8 : (now - started) / 1000);
        gl.uniform2f(steerLocation, steer.x, steer.y);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        const settling = steer.x !== steer.tx || steer.y !== steer.ty;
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
        aria-label="Vía. El puntero o las flechas la dirigen."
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
          restSteer();
          onPointerLeave?.(event);
        }}
        onPointerCancel={(event) => {
          restSteer();
          onPointerCancel?.(event);
        }}
        onBlur={(event) => {
          restSteer();
          onBlur?.(event);
        }}
        onKeyDown={(event) => {
          const steer = steerRef.current;
          const step = 0.35;
          let handled = true;
          switch (event.key) {
            case "ArrowLeft":
              steer.tx = clampUnit(steer.tx - step);
              break;
            case "ArrowRight":
              steer.tx = clampUnit(steer.tx + step);
              break;
            case "ArrowUp":
              steer.ty = clampUnit(steer.ty + step);
              break;
            case "ArrowDown":
              steer.ty = clampUnit(steer.ty - step);
              break;
            case "Escape":
            case "Home":
              steer.tx = 0;
              steer.ty = 0;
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
ViaA.displayName = "ViaA";

export { ViaA };
