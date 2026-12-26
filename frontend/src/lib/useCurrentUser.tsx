"use client";

import { useEffect, useState } from "react";
import { z } from "zod";
import { apiGet } from "@/lib/api";
import { AUTH_CHANGED_EVENT } from "@/lib/auth-events";

const meSchema = z.object({ fullName: z.string() });
export type CurrentUser = z.infer<typeof meSchema>;

/** undefined: در حال بررسی ، null: مهمان */
export function useCurrentUser() {
  const [user, setUser] = useState<CurrentUser | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    // فقط پاسخ آخرین درخواست اعمال می‌شود
    let latest = 0;
    const sync = () => {
      const id = ++latest;
      apiGet("/auth/me", meSchema)
        .then((me) => active && id === latest && setUser(me))
        .catch(() => active && id === latest && setUser(null));
    };
    sync();
    window.addEventListener(AUTH_CHANGED_EVENT, sync);
    return () => {
      active = false;
      window.removeEventListener(AUTH_CHANGED_EVENT, sync);
    };
  }, []);

  return [user, setUser] as const;
}