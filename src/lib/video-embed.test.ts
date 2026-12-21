import { expect, test } from "vitest";
import { getVideoEmbedUrl } from "./video-embed";

test.each([
    ["https://youtu.be/abc?t=3", "https://www.youtube-nocookie.com/embed/abc"],
    ["https://www.youtube.com/watch?v=abc", "https://www.youtube-nocookie.com/embed/abc"],
    ["https://m.youtube.com/shorts/abc", "https://www.youtube-nocookie.com/embed/abc"],
    ["https://vimeo.com/123/h4sh", "https://player.vimeo.com/video/123?dnt=1&h=h4sh"],
    ["https://vimeo.com/about", null],
    ["https://youtube.com.evil.test/watch?v=abc", null],
    ["not a link", null],
])("%s", (link, embed) => expect(getVideoEmbedUrl(link)).toBe(embed));

test("adds autoplay after either kind of address", () => {
    expect(getVideoEmbedUrl("https://youtu.be/abc", { autoplay: true })).toBe("https://www.youtube-nocookie.com/embed/abc?autoplay=1");
    expect(getVideoEmbedUrl("https://vimeo.com/123", { autoplay: true })).toBe("https://player.vimeo.com/video/123?dnt=1&autoplay=1");
    expect(getVideoEmbedUrl("https://example.com/v", { autoplay: true })).toBeNull();
});
