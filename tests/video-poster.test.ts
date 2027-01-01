import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError, parseBody } from "@/lib/api";
import { prepare } from "@/lib/client/prepare";
import { guestFileSchema } from "@/lib/uploads/schema";

// Just enough of a browser to take one frame out of a 1920x1080 clip.
function fakeVideo() {
  const video: Record<string, unknown> = {
    videoWidth: 1920,
    videoHeight: 1080,
    duration: 10,
    removeAttribute: () => {},
    load: () => {},
  };
  const fire = (name: string) =>
    queueMicrotask(() => (video[name] as () => void)?.());
  Object.defineProperty(video, "src", { set: () => fire("onloadedmetadata") });
  Object.defineProperty(video, "currentTime", { set: () => fire("onseeked") });
  return video;
}

function fakeCanvas() {
  return {
    width: 0,
    height: 0,
    getContext: () => ({ drawImage: () => {}, fillRect: () => {} }),
    toBlob: (done: (b: Blob) => void, mime: string) =>
      done(new Blob(["frame"], { type: mime })),
  };
}

const CLIP = new File(["clip"], "IMG_1.mov", { type: "video/quicktime" });

describe("preparing a video", () => {
  beforeEach(() => {
    vi.stubGlobal("document", {
      createElement: (tag: string) =>
        tag === "video" ? fakeVideo() : fakeCanvas(),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("describes the poster with its real size, which the server accepts", async () => {
    const { descriptor } = await prepare(CLIP);
    const poster = descriptor.poster as { width: number; height: number };

    expect(poster.width).toBeGreaterThan(0);
    expect(poster.width / poster.height).toBeCloseTo(16 / 9, 1);
    expect(guestFileSchema.parse(descriptor).poster).toMatchObject({
      width: poster.width,
      height: poster.height,
    });
  });
});

describe("what the server does with a bad description", () => {
  const poster = { size: 10, format: "webp", width: 0, height: 0 };

  it("drops a broken poster and keeps the video", () => {
    const file = guestFileSchema.parse({ size: 5, type: "video/mp4", poster });
    expect(file.size).toBe(5);
    expect(file.poster).toBeNull();
  });

  it("never shows a guest the validator's own wording", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const request = new Request("http://localhost/api/upload/presign", {
      method: "POST",
      body: JSON.stringify({ size: 0, type: "video/mp4" }),
    });
    const error = await parseBody(request, guestFileSchema).catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).not.toMatch(/number|greater than/i);
    expect(JSON.stringify(warn.mock.calls)).toContain("size");
    warn.mockRestore();
  });
});
