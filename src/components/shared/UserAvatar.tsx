"use client";

import { useState } from "react";
import { cn } from "cn";

type UserAvatarProps = {
  src?: string | null;
  name?: string | null;
  className?: string;
};

const INITIAL_COLORS = [
  "#d64222", "#d66c1d", "#d09a18", "#cbbb12", "#a7c916", "#8acb16",
  "#62c81c", "#32c81c", "#15c927", "#17c955", "#1fc988", "#1ec7a7",
  "#16bdc1", "#1aa6c9", "#2583cf", "#2460d0", "#2437d0", "#4424d0",
  "#6421d0", "#8520ce", "#a21fca", "#bf1fc0", "#cc2398", "#d1246f",
  "#d3234a", "#ce2424",
];

function getInitial(name?: string | null) {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (!parts.length) return "?";
  const first = parts[0].charAt(0);
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : "";
  return `${first}${last}`.toLocaleUpperCase();
}

/** Avatar image with a Google-style colored initial when no usable image is available. */
export function UserAvatar({ src, name, className }: UserAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imageFailed = !src || failedSrc === src;
  const initial = getInitial(name);
  const letterIndex = initial.charCodeAt(0) - 65;
  const backgroundColor = letterIndex >= 0 && letterIndex < INITIAL_COLORS.length
    ? INITIAL_COLORS[letterIndex]
    : "#5f6368";

  return (
    <span
      className={cn("relative inline-flex shrink-0 overflow-hidden rounded-full", className)}
      style={{ backgroundColor }}
    >
      {!imageFailed ? (
        <img
          src={src}
          alt={name ? `${name}'s avatar` : "User avatar"}
          className="absolute inset-0 size-full rounded-full object-cover"
          onError={() => setFailedSrc(src ?? null)}
        />
      ) : (
        <span
          role="img"
          aria-label={name ? `${name}'s default avatar (${initial})` : "Default avatar"}
          className="flex size-full items-center justify-center text-[#f8d4c5]"
        >
          <svg viewBox="0 0 48 48" aria-hidden="true" className="size-full">
            <text
              x="24"
              y="34"
              textAnchor="middle"
              fontFamily="Arial, sans-serif"
              fontSize={initial.length > 1 ? "21" : "28"}
              fontWeight="700"
              fill="currentColor"
            >
              {initial}
            </text>
          </svg>
        </span>
      )}
    </span>
  );
}
