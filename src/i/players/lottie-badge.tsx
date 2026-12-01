import { DotLottieReact, setWasmUrl } from "@lottiefiles/dotlottie-react";
import wasmUrl from "@lottiefiles/dotlottie-web/dist/dotlottie-player.wasm?url";

setWasmUrl(wasmUrl);

const src = `${import.meta.env.BASE_URL}lottie/badge.json`;

/** Secuencia cerrada (docs/13 §8.2). El JSON vive en public/ y se copia al build. */
export default function LottieBadge() {
  return (
    <DotLottieReact
      src={src}
      loop
      autoplay
      style={{ width: 160, height: 160, marginInline: "auto" }}
    />
  );
}
