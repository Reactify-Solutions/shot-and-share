"use client";

import { useEffect, useState } from "react";

import { acceptAttribute } from "@/lib/media/accept";

/**
 * Starts on the wildcards, which every picker takes, because a guest can open the picker
 * before the script has loaded. The full list is added after load where it helps.
 */
export function useAccept(video: boolean): string {
  const [accept, setAccept] = useState(() => acceptAttribute({ video }));

  useEffect(() => {
    setAccept(
      acceptAttribute({
        video,
        ua: typeof navigator === "undefined" ? undefined : navigator.userAgent,
      }),
    );
  }, [video]);

  return accept;
}
