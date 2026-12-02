declare module "zdog" {
  interface Vec {
    x?: number;
    y?: number;
    z?: number;
  }

  interface Rotatable {
    rotate: { x: number; y: number; z: number };
    zoom: number;
  }

  interface ItemOptions {
    addTo?: unknown;
    translate?: Vec;
    rotate?: Vec;
    color?: string;
    stroke?: number;
    fill?: boolean;
    closed?: boolean;
    backface?: boolean;
  }

  interface IllustrationOptions {
    element: Element | string;
    zoom?: number;
    dragRotate?: boolean;
    resize?: boolean | "fullscreen";
    onDragStart?: () => void;
    onResize?: (this: Rotatable, width: number, height: number) => void;
  }

  class Anchor {
    rotate: { x: number; y: number; z: number };
    constructor(options?: ItemOptions);
  }

  class Group extends Anchor {
    constructor(options?: ItemOptions & { updateSort?: boolean });
  }

  class Shape extends Anchor {
    constructor(options?: ItemOptions & { path?: Vec[] });
  }

  class Ellipse extends Shape {
    constructor(
      options?: ItemOptions & {
        diameter?: number;
        width?: number;
        height?: number;
        quarters?: number;
      },
    );
  }

  class Rect extends Shape {
    constructor(options?: ItemOptions & { width?: number; height?: number });
  }

  class Polygon extends Shape {
    constructor(options?: ItemOptions & { sides?: number; radius?: number });
  }

  class Hemisphere extends Ellipse {
    constructor(options?: ItemOptions & { diameter?: number });
  }

  class Illustration implements Rotatable {
    rotate: { x: number; y: number; z: number };
    zoom: number;
    constructor(options: IllustrationOptions);
    updateRenderGraph(): void;
    setResize(resize: boolean): void;
  }

  const Zdog: {
    TAU: number;
    Illustration: typeof Illustration;
    Anchor: typeof Anchor;
    Group: typeof Group;
    Shape: typeof Shape;
    Ellipse: typeof Ellipse;
    Rect: typeof Rect;
    Polygon: typeof Polygon;
    Hemisphere: typeof Hemisphere;
  };

  export default Zdog;
}
