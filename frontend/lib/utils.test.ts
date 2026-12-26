import { describe, expect, it } from "vitest";
import { getVideoId } from "./utils";

describe("getVideoId", () => {
    it("parses watch, short, shorts, and live URLs", () => {
        expect(getVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
        expect(getVideoId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
        expect(getVideoId("https://www.youtube.com/shorts/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
        expect(getVideoId("https://www.youtube.com/live/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
        expect(getVideoId("https://www.youtube.com/embed/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    });

    it("returns null for unrelated URLs", () => {
        expect(getVideoId("https://example.com/watch?v=dQw4w9WgXcQ")).toBeNull();
        expect(getVideoId("not a url")).toBeNull();
    });
});
