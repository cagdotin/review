declare module "glimpseui" {
  export interface GlimpseWindow {
    close(): void;
    send(js: string): void;
    setHTML(html: string): void;
    on(event: "message", handler: (data: unknown) => void): void;
    on(event: "closed", handler: () => void): void;
    on(event: "error", handler: (error: Error) => void): void;
  }

  export function open(
    html: string,
    options?: {
      width?: number;
      height?: number;
      title?: string;
    },
  ): GlimpseWindow;
}
