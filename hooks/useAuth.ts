/** Loads the current authenticated user and handles protected scanning navigation. */
"use client";

import { useEffect, useState } from "react";
import type { UserResponse } from "@/models/api";
import { authService } from "@/services/auth.service";
import { hasSession } from "@/services/session.service";

export function useAuth(authPage: boolean, scan: boolean) {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (authPage || user) return;
    if (!hasSession()) {
      if (scan) window.location.replace("/login?next=scan");
      return;
    }
    let active = true;
    authService.me().then(({ data }) => {
      if (active) { setError(""); setUser(data); }
    }).catch(e => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [authPage, scan, user]);

  return { user, error };
}
