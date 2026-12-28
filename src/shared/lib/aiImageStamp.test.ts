import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ro from "@/i18n/messages/ro.json";
import en from "@/i18n/messages/en.json";
import nl from "@/i18n/messages/nl.json";
import {
  AI_IMAGE_LABEL,
  aiImageLabelText,
  labelLayout,
  stampAiLabel,
  stampedAiFile,
  stampedMime,
  withExtension,
} from "./aiImageStamp";

describe("aiImageLabelText", () => {
  it("matches render.aiImage in the message files", () => {
    expect(AI_IMAGE_LABEL.ro).toBe(ro.render.aiImage);
    expect(AI_IMAGE_LABEL.en).toBe(en.render.aiImage);
    expect(AI_IMAGE_LABEL.nl).toBe(nl.render.aiImage);
  });

  it("follows the interface language, English for anything else", () => {
    expect(aiImageLabelText("ro")).toBe("Imagine generată cu AI");
    expect(aiImageLabelText("nl-BE")).toBe("AI-gegenereerde afbeelding");
    expect(aiImageLabelText("en")).toBe("AI-generated image");
    expect(aiImageLabelText("de")).toBe("AI-generated image");
    expect(aiImageLabelText(undefined)).toBe("AI-generated image");
  });
});

describe("labelLayout", () => {
  it("scales with the short side and stays between 12 and 40 px", () => {
    expect(labelLayout(1024, 1024).fontSize).toBe(23);
    expect(labelLayout(2752, 1536).fontSize).toBe(34);
    expect(labelLayout(200, 150).fontSize).toBe(12);
    expect(labelLayout(8000, 6000).fontSize).toBe(40);
    expect(labelLayout(0, 0).fontSize).toBe(12);
  });

  it("keeps padding and margin proportional", () => {
    const l = labelLayout(1000, 1000);
    expect(l.padX).toBeGreaterThan(l.padY);
    expect(l.margin).toBeGreaterThan(0);
  });
});

describe("stampedMime / withExtension", () => {
  it("keeps JPEG, writes everything else as PNG", () => {
    expect(stampedMime("image/jpeg")).toBe("image/jpeg");
    expect(stampedMime("image/jpg")).toBe("image/jpeg");
    expect(stampedMime("image/png")).toBe("image/png");
    expect(stampedMime("image/webp")).toBe("image/png");
    expect(stampedMime("")).toBe("image/png");
  });

  it("puts the matching extension on the file name", () => {
    expect(withExtension("modulca-render-1.png", "image/jpeg")).toBe("modulca-render-1.jpg");
    expect(withExtension("modulca-a.b.jpg", "image/png")).toBe("modulca-a.b.png");
    expect(withExtension("render", "image/png")).toBe("render.png");
  });
});

describe("stampAiLabel (mocked canvas)", () => {
  const calls: { fillText: string[]; toBlobMime: string[] } = { fillText: [], toBlobMime: [] };
  let OrigImage: typeof Image;

  beforeEach(() => {
    calls.fillText = [];
    calls.toBlobMime = [];
    OrigImage = globalThis.Image;
    class FakeImage {
      naturalWidth = 1600;
      naturalHeight = 900;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_v: string) { queueMicrotask(() => this.onload?.()); }
    }
    globalThis.Image = FakeImage as unknown as typeof Image;
    URL.createObjectURL = vi.fn(() => "blob:fake");
    URL.revokeObjectURL = vi.fn();
    const ctx = {
      font: "", fillStyle: "", textBaseline: "",
      fillRect: vi.fn(), drawImage: vi.fn(), beginPath: vi.fn(), moveTo: vi.fn(), lineTo: vi.fn(),
      arc: vi.fn(), closePath: vi.fn(), fill: vi.fn(),
      measureText: (t: string) => ({ width: t.length * 10 }),
      fillText: (t: string) => { calls.fillText.push(t); },
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx as any);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (cb, mime) {
      calls.toBlobMime.push(mime ?? "");
      cb(new Blob(["stamped"], { type: mime }));
    });
  });

  afterEach(() => {
    globalThis.Image = OrigImage;
    vi.restoreAllMocks();
  });

  it("writes the label text on the image and keeps the JPEG type", async () => {
    const out = await stampAiLabel(new Blob(["x"], { type: "image/jpeg" }), "Imagine generată cu AI");
    expect(calls.fillText).toEqual(["Imagine generată cu AI"]);
    expect(calls.toBlobMime).toEqual(["image/jpeg"]);
    expect(await out.text()).toBe("stamped");
  });

  it("stampedAiFile uses the locale and fixes the extension", async () => {
    const file = await stampedAiFile(new Blob(["x"], { type: "image/webp" }), "modulca-render.webp", "nl");
    expect(calls.fillText).toEqual(["AI-gegenereerde afbeelding"]);
    expect(file.filename).toBe("modulca-render.png");
    expect(file.blob.type).toBe("image/png");
  });

  it("returns the original blob when there is no 2D context", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const input = new Blob(["x"], { type: "image/png" });
    expect(await stampAiLabel(input, "AI-generated image")).toBe(input);
  });
});
