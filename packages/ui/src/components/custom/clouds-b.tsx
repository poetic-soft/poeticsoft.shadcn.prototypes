/**
 * Custom (no equivalente en shadcn). `components/custom/` — fuera del catálogo CLI.
 * clouds-b. CLOUDS de Vanta (Teng Bao, MIT).
 * https://github.com/tengbao/vanta/blob/master/src/vanta.clouds.js
 * El puntero mueve la cámara alrededor del volumen. La mirada también deriva sola.
 */
import * as React from "react";
import {
  Camera,
  Color,
  Mesh,
  PlaneBufferGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { cn } from "#lib/utils";
import { CLOUD_FRAG, CLOUD_VERT } from "./vanta/clouds-shader";

const SCALE = 3;
const SCALE_MOBILE = 12;

function colorVec(hex: number) {
  const color = new Color(hex);
  return new Vector3(color.r, color.g, color.b);
}

function isMobile() {
  return (
    window.innerWidth < 600 ||
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent,
    )
  );
}

const CloudsB = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  ({ className, ...props }, ref) => {
    const hostRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
      const host = hostRef.current;
      if (!host) return;

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const renderer = new WebGLRenderer({ alpha: true, antialias: true });
      renderer.setClearColor(0xffffff, 1);
      renderer.domElement.className = "absolute inset-0 h-full w-full";
      host.appendChild(renderer.domElement);

      const scene = new Scene();
      const camera = new Camera();
      camera.position.z = 1;
      const uniforms = {
        iTime: { value: 0 },
        iResolution: { value: new Vector2(1, 1) },
        iMouse: { value: new Vector2(0, 0) },
        speed: { value: 1 },
        skyColor: { value: colorVec(0x68b8d7) },
        cloudColor: { value: colorVec(0xadc1de) },
        cloudShadowColor: { value: colorVec(0x183550) },
        sunColor: { value: colorVec(0xff9919) },
        sunGlareColor: { value: colorVec(0xff6633) },
        sunlightColor: { value: colorVec(0xff9933) },
        backgroundColor: { value: colorVec(0xffffff) },
      };
      const material = new ShaderMaterial({
        uniforms,
        vertexShader: CLOUD_VERT,
        fragmentShader: CLOUD_FRAG,
      });
      const cloud = new Mesh(new PlaneBufferGeometry(2, 2), material);
      scene.add(cloud);

      let frame = 0;
      let stopped = false;
      let prev = performance.now();
      let t2 = 0;
      let fittedW = 0;
      let fittedH = 0;
      let mouseX = 0.5;
      let mouseY = 0.5;
      let easeX = 0.5;
      let easeY = 0.5;

      const fit = () => {
        const width = host.clientWidth;
        const height = host.clientHeight;
        if (width <= 0 || height <= 0) return;
        const scale = isMobile() ? SCALE_MOBILE : SCALE;
        const ratio = (window.devicePixelRatio || 1) / scale;
        if (width === fittedW && height === fittedH && renderer.getPixelRatio() === ratio) {
          return;
        }
        fittedW = width;
        fittedH = height;
        renderer.setPixelRatio(ratio);
        renderer.setSize(width, height, false);
        uniforms.iResolution.value.set(
          renderer.domElement.width,
          renderer.domElement.height,
        );
      };

      const aim = (clientX: number, clientY: number) => {
        const rect = renderer.domElement.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        if (rect.width <= 0 || rect.height <= 0) return;
        if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
        mouseX = x / rect.width;
        mouseY = y / rect.height;
      };

      const onMove = (event: MouseEvent) => aim(event.clientX, event.clientY);
      const onTouch = (event: TouchEvent) => {
        if (event.touches.length !== 1) return;
        aim(event.touches[0].clientX, event.touches[0].clientY);
      };

      const draw = () => {
        if (stopped) return;
        const now = performance.now();
        let elapsed = (now - prev) / (1000 / 60);
        elapsed = Math.max(0.2, Math.min(elapsed, 5));
        prev = now;
        if (!reduced) t2 += elapsed;
        uniforms.iTime.value = t2 * 0.016667;
        fit();
        easeX += (mouseX - easeX) * 0.05;
        easeY += (mouseY - easeY) * 0.05;
        const canvas = renderer.domElement;
        uniforms.iMouse.value.set(easeX * canvas.width, easeY * canvas.height);
        renderer.render(scene, camera);
        if (document.visibilityState === "visible") {
          frame = requestAnimationFrame(draw);
        }
      };

      const onVisible = () => {
        if (document.visibilityState !== "visible") return;
        prev = performance.now();
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(draw);
      };

      frame = requestAnimationFrame(draw);
      window.addEventListener("mousemove", onMove);
      window.addEventListener("touchstart", onTouch, { passive: true });
      window.addEventListener("touchmove", onTouch, { passive: true });
      document.addEventListener("visibilitychange", onVisible);
      const observer = new ResizeObserver(fit);
      observer.observe(host);

      return () => {
        stopped = true;
        cancelAnimationFrame(frame);
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("touchstart", onTouch);
        window.removeEventListener("touchmove", onTouch);
        document.removeEventListener("visibilitychange", onVisible);
        observer.disconnect();
        cloud.geometry.dispose();
        material.dispose();
        renderer.forceContextLoss();
        renderer.dispose();
        renderer.domElement.remove();
      };
    }, []);

    return (
      <div
        ref={(node) => {
          hostRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        {...props}
        aria-label="Nubes de Vanta. El puntero mueve la cámara alrededor."
        className={cn("relative size-full overflow-hidden bg-white", className)}
      />
    );
  },
);
CloudsB.displayName = "CloudsB";

export { CloudsB };
