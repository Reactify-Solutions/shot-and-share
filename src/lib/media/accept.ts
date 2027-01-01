import { type MediaKind } from "@/types/db";
import {
  IMAGE_EXT,
  IMAGE_MIME,
  VIDEO_MIME,
  imageFormatFromMime,
  videoFormatFromMime,
} from "@/lib/media/formats";
import { MB } from "@/lib/tiers";

const PHOTO_MIME = [...Object.values(IMAGE_MIME), "image/heif"];

export const ACCEPTED_MIME = [...PHOTO_MIME, ...Object.values(VIDEO_MIME)];

/**
 * A MIME-only `accept` greys out HEIC: pickers match on the type the OS reports, which
 * for HEIC is often nothing.
 */
const PHOTO_EXT = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".gif",
  ".heic",
  ".heif",
];

const VIDEO_EXT = [".mp4", ".mov", ".m4v", ".webm"];

export const ACCEPT_ATTRIBUTE_PHOTO = [
  "image/*",
  ...PHOTO_MIME,
  ...PHOTO_EXT,
].join(",");

export const ACCEPT_ATTRIBUTE_ALL = [
  "image/*",
  "video/*",
  ...ACCEPTED_MIME,
  ...PHOTO_EXT,
  ...VIDEO_EXT,
].join(",");

/**
 * Recent iOS hands the accept list to the system photo picker, whose Add button does
 * nothing when the list has an entry it cannot resolve, such as a bare extension.
 */
export const WILDCARD_ACCEPT_PHOTO = "image/*";
export const WILDCARD_ACCEPT_ALL = "image/*,video/*";

/**
 * Every browser on an iPhone or iPad opens Apple's picker, Chrome and Firefox included.
 * The iPad can report itself as a Mac, so those are matched by their iOS names.
 */
export function usesApplePicker(ua: string | undefined | null): boolean {
  if (!ua) return false;
  if (/iPhone|iPad|iPod|CriOS|FxiOS|EdgiOS|OPiOS/.test(ua)) return true;
  return /Safari\//.test(ua) && !/Chrome\/|Chromium|Android/.test(ua);
}

export function acceptAttribute({
  video,
  ua,
}: {
  video: boolean;
  ua?: string | null;
}): string {
  if (!ua || usesApplePicker(ua)) {
    return video ? WILDCARD_ACCEPT_ALL : WILDCARD_ACCEPT_PHOTO;
  }
  return video ? ACCEPT_ATTRIBUTE_ALL : ACCEPT_ATTRIBUTE_PHOTO;
}

/** In-app browsers (WKWebView) hand over one photo at a time on several iOS builds. */
const IN_APP = [
  ["Instagram", "Instagram"],
  ["FBAN", "Facebook"],
  ["FBAV", "Facebook"],
  ["FB_IAB", "Facebook"],
  ["Messenger", "Messenger"],
  ["WhatsApp", "WhatsApp"],
  ["Viber", "Viber"],
  ["Snapchat", "Snapchat"],
  ["TikTok", "TikTok"],
  ["BytedanceWebview", "TikTok"],
  ["Twitter", "X"],
  ["LinkedInApp", "LinkedIn"],
  ["Line/", "LINE"],
  ["MicroMessenger", "WeChat"],
  ["Telegram", "Telegram"],
] as const;

export function inAppBrowser(ua: string | undefined | null): string | null {
  if (!ua) return null;
  for (const [needle, name] of IN_APP) {
    if (ua.includes(needle)) return name;
  }
  return null;
}

export function classify(
  mime: string,
): { kind: MediaKind; ext: string } | null {
  const image = imageFormatFromMime(mime);
  if (image) return { kind: "photo", ext: IMAGE_EXT[image] };

  // A VideoFormat id is its own extension: "mp4", "webm", "mov".
  const video = videoFormatFromMime(mime);
  if (video) return { kind: "video", ext: video };

  return null;
}

export function displayName(mime: string): string {
  return classify(mime)?.kind === "video" ? "video" : "photo";
}

export const COVER_PAGE_SIZE = 20;

export const POSTER_MAX_EDGE = 720;
export const MAX_POSTER_BYTES = 2 * MB;

export const MAX_THUMB_BYTES = 512 * 1024;
