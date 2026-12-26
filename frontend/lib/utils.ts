import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}


const VIDEO_ID_RE = /^[\w-]{11}$/;

function idIfValid(value: string | null | undefined): string | null {
  return value && VIDEO_ID_RE.test(value) ? value : null;
}

export const getVideoId = (url: string) => {
  if (!url) return null;
  const trimmed = url.trim();

  try {
    const parsed = new URL(trimmed.includes("://") ? trimmed : `https://${trimmed}`);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      return idIfValid(parsed.pathname.split("/").filter(Boolean)[0]);
    }

    if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com" || host === "youtube-nocookie.com") {
      const fromQuery = idIfValid(parsed.searchParams.get("v"));
      if (fromQuery) return fromQuery;

      const parts = parsed.pathname.split("/").filter(Boolean);
      if (parts.length >= 2 && ["shorts", "live", "embed", "v", "e"].includes(parts[0])) {
        return idIfValid(parts[1]);
      }
      return null;
    }

    return null;
  } catch {
    // Fall through to substring matching for partial pastes.
  }

  const shortsOrLive = trimmed.match(/\/(?:shorts|live|embed|v)\/([\w-]{11})/);
  if (shortsOrLive) return shortsOrLive[1];

  const watch = trimmed.match(/[?&]v=([\w-]{11})/);
  if (watch) return watch[1];

  const shortHost = trimmed.match(/youtu\.be\/([\w-]{11})/);
  if (shortHost) return shortHost[1];

  return null;
};

export const timeToSeconds = (timeStr: string): number => {
  if (!timeStr) return 0;

  const parts = timeStr.split(":");

  if (parts.length === 3) {
    // HH:MM:SS or HH:MM:SS.mmm
    return parseInt(parts[0], 10) * 3600 + parseInt(parts[1], 10) * 60 + parseFloat(parts[2]);
  } else if (parts.length === 2) {
    // MM:SS or MM:SS.mmm
    return parseInt(parts[0], 10) * 60 + parseFloat(parts[1]);
  } else if (parts.length === 1) {
    // SS or SS.mmm
    return parseFloat(parts[0]);
  }

  return parseFloat(timeStr) || 0;
};

export const secondsToTime = (seconds: number): string => {
  seconds = Math.round(seconds * 1000) / 1000;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  const pad = (num: number) => num.toString().padStart(2, "0");

  // Format as HH:MM:SS.mmm for precision matching backend
  return `${pad(h)}:${pad(m)}:${s.toFixed(3).padStart(6, '0')}`;
};

