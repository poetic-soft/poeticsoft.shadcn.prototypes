export class App {
  constructor(container: HTMLElement, options?: object);
  loadAssets(): Promise<void>;
  init(): void;
  dispose(): void;
}
