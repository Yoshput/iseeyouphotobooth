"use client";

import { useEffect, useState } from "react";

/**
 * Resolves a public customer route when inside the admin subdomain
 * (e.g. admin.optikiseeyou.com -> https://optikiseeyou.com/marketplace/lacak),
 * avoiding 404 rewrites to /admin/*.
 */
export function resolvePublicUrl(path: string): string {
  if (typeof window !== "undefined") {
    const h = window.location.hostname.toLowerCase();
    if (
      h === "admin.optikiseeyou.com" ||
      (h.startsWith("admin.") && h.endsWith("optikiseeyou.com"))
    ) {
      return `https://optikiseeyou.com${path}`;
    }
    if (h === "admin.localhost") {
      return `http://localhost:${window.location.port || "3000"}${path}`;
    }
  }
  return path;
}

export function usePublicUrl(path: string): string {
  const [href, setHref] = useState(path);
  useEffect(() => {
    setHref(resolvePublicUrl(path));
  }, [path]);
  return href;
}
