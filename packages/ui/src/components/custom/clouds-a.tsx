/**
 * Custom (no equivalente en shadcn). `components/custom/` — fuera del catálogo CLI.
 * clouds-a. Terreno volumétrico. El puntero gira la cámara.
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
uniform vec2 u_look;

out vec4 fragColor;

float m(vec3 p,float o){
    p.xz+=sin(p.y*.3+p.zx*.1+u_time*.15)*1.5;
    float s=-sin(p.x*.045)*sin(p.z*.045),d=min(max(5.4-.18*p.y-8.*s,p.y-1.-2.*sin(p.x*.05+p.z*.07)),p.y+12.);
    p-=u_time*vec3(.6,.15,0.);
    for (float e=.25;e<o;e+=e) {
        d-=(abs(dot(sin(p*e),cos(p.yzx*e)))-.3)/e*.8;
    }
    return d;
}
float n(float d){
    d=clamp(1.-d*.8,0.,1.);
    return d*d;
}
void main(){
    vec3 r=normalize(vec3(gl_FragCoord.xy*2.-u_resolution,-u_resolution.x));
    float cy=cos(u_look.x*.55),sy=sin(u_look.x*.55);
    float cp=cos(u_look.y*.32),sp=sin(u_look.y*.32);
    r=vec3(cy*r.x-sy*r.z,r.y,sy*r.x+cy*r.z);
    r=vec3(r.x,cp*r.y-sp*r.z,sp*r.y+cp*r.z);
    vec3 L=vec3(.45,.25,-.85),p,c=vec3(0.),s=mix(vec3(1.,.64,.38),vec3(.13,.22,.5),clamp(r.y*2.5+.1,0.,1.))+vec3(1.,.55,.2)*pow(max(dot(r,vec3(.45,.05,-.89)),0.),16.)*.7,v=vec3(0.);
    float z=0.,t=1.,d=0.,a=0.,g=0.,o=0.,k=0.,i=0.;
    for (;i++<300.&&t>.01;z+=g){
        p=z*r;
        d=m(p,16.)+max(10.-z,0.);
        g=max(d*.4,.08);
        if (d<1.25){
            a=n(d)*2.5*g;
            o=0.;
            for (k=.25;k<8.;k+=k) {
                o+=n(m(p+L*k,8.))*k;
            }
            k=n(m(p+vec3(0.,2.,0.),8.));
            v=mix(s,mix(vec3(.16,.21,.42),vec3(.21,.15,.34),k)*(1.-.7*k)*(.75+.02*p.y)+vec3(1.1,.77,.4)*exp(-o*vec3(.8,1.08,1.44))*(1.+1.2*pow(max(dot(r,L),0.),6.))+vec3(.1375,.125,.15)*exp(-o*.2),exp(-z*.006));
            d=dot(v,vec3(.3,.55,.15));
            c+=t*a*mix(d*vec3(.9,1.,1.35),v,clamp(d*2.5-.2,0.,1.));
            t*=1.-a;
        }
    }
    fragColor=vec4(c+t*s,1.);
}
`;

/** Tope del buffer. En un hueco pequeño del interface el canvas ya es menor. */
const MAX_EDGE = 320;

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
  let width = Math.max(1, Math.round(rect.width));
  let height = Math.max(1, Math.round(rect.height));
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

type Look = { x: number; y: number; tx: number; ty: number };

function clampUnit(value: number) {
  return Math.min(1, Math.max(-1, value));
}

const CloudsA = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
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
    const lookRef = React.useRef<Look>({ x: 0, y: 0, tx: 0, ty: 0 });
    const kickRef = React.useRef<(() => void) | null>(null);
    const [error, setError] = React.useState<string | null>(null);

    function aim(target: HTMLDivElement, clientX: number, clientY: number) {
      const rect = target.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const look = lookRef.current;
      look.tx = clampUnit(((clientX - rect.left) / rect.width) * 2 - 1);
      look.ty = clampUnit(((rect.bottom - clientY) / rect.height) * 2 - 1);
      kickRef.current?.();
    }

    function restLook() {
      const look = lookRef.current;
      look.tx = 0;
      look.ty = 0;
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
      const lookLocation = gl.getUniformLocation(program, "u_look");
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const started = performance.now();

      const draw = (now: number) => {
        if (stopped) return;
        const look = lookRef.current;
        const factor = reduced ? 1 : 0.12;
        look.x += (look.tx - look.x) * factor;
        look.y += (look.ty - look.y) * factor;
        if (Math.abs(look.tx - look.x) < 0.001) look.x = look.tx;
        if (Math.abs(look.ty - look.y) < 0.001) look.y = look.ty;
        fitBuffer(canvas);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.useProgram(program);
        gl.uniform2f(resolution, canvas.width, canvas.height);
        gl.uniform1f(time, reduced ? 8 : (now - started) / 1000);
        gl.uniform2f(lookLocation, look.x, look.y);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        const settling = look.x !== look.tx || look.y !== look.ty;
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
        aria-label="Terreno volumétrico. El puntero o las flechas giran la vista."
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
          restLook();
          onPointerLeave?.(event);
        }}
        onPointerCancel={(event) => {
          restLook();
          onPointerCancel?.(event);
        }}
        onBlur={(event) => {
          restLook();
          onBlur?.(event);
        }}
        onKeyDown={(event) => {
          const look = lookRef.current;
          const step = 0.35;
          let handled = true;
          switch (event.key) {
            case "ArrowLeft":
              look.tx = clampUnit(look.tx - step);
              break;
            case "ArrowRight":
              look.tx = clampUnit(look.tx + step);
              break;
            case "ArrowUp":
              look.ty = clampUnit(look.ty + step);
              break;
            case "ArrowDown":
              look.ty = clampUnit(look.ty - step);
              break;
            case "Escape":
            case "Home":
              look.tx = 0;
              look.ty = 0;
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
CloudsA.displayName = "CloudsA";

export { CloudsA };
