import { execFile } from "child_process";

/** Kill a process and its children (yt-dlp / ffmpeg trees). */
export function killProcessTree(pid: number | undefined) {
    if (!pid) return;
    if (process.platform === "win32") {
        execFile("taskkill", ["/pid", String(pid), "/T", "/F"], () => undefined);
        return;
    }
    try {
        process.kill(-pid, "SIGTERM");
    } catch {
        try {
            process.kill(pid, "SIGTERM");
        } catch {
            /* ignore */
        }
    }
}
