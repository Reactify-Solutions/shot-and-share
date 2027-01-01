import { beforeEach, describe, expect, it, vi } from "vitest";

const expiries: number[] = [];
vi.mock("@/lib/storage", () => ({
  storage: {
    presignDownload: vi.fn(async (o: { expiresInSeconds: number }) => {
      expiries.push(o.expiresInSeconds);
      return "https://bucket.test/in";
    }),
    presignUpload: vi.fn(async (o: { expiresInSeconds: number }) => {
      expiries.push(o.expiresInSeconds);
      return { url: "https://bucket.test", fields: {}, fileField: "file" };
    }),
  },
}));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({}) }));
vi.mock("@/lib/db/media-repo", () => ({
  findMediaAnyStatus: vi.fn(),
  listPendingProcessing: vi.fn(async () => [
    {
      id: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
      event_id: "11111111-2222-3333-4444-555555555555",
      owner_id: "00000000-1111-2222-3333-444444444444",
      kind: "video",
      mime_type: "video/quicktime",
      media_key: "owner/event/full/clip.mov",
      poster_key: null,
      size_bytes: 500 * 1024 * 1024,
    },
  ]),
}));

const { GET } = await import("@/app/api/internal/transcode/route");

const claim = (secret: string) =>
  GET(
    new Request("https://app.test/api/internal/transcode?limit=1", {
      headers: { authorization: `Bearer ${secret}` },
    }),
  );

describe("claiming transcode jobs", () => {
  beforeEach(() => {
    expiries.length = 0;
    vi.stubEnv("WORKER_SECRET", "right-secret");
  });

  it("gives every link long enough to convert a long 4K clip", async () => {
    const res = await claim("right-secret");
    expect(res.status).toBe(200);
    expect((await res.json()).jobs).toHaveLength(1);
    // One link to read the clip, one to write it back, one for its poster.
    expect(expiries).toHaveLength(3);
    expect(Math.min(...expiries)).toBeGreaterThanOrEqual(2 * 60 * 60);
  });

  it("hands out nothing for a wrong secret", async () => {
    const res = await claim("wrong-secret");
    expect(res.status).toBe(401);
    expect(expiries).toHaveLength(0);
  });
});
