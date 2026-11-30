# Agent instructions

You are setting up a scroll-driven video hero for the person you're working with. Their video fills the screen and
plays forwards as they scroll down and backwards as they scroll up, with a few lines of their copy fading in over it.
It's the private jet scroll from the Higgsfield blog "Private jet scroll: the storyboard and the prompt". Keep it
simple and local. Ask before anything that costs money, uses credits, or puts something online.

## 1. Ask first

- Which video to use: a file on their computer (MP4 or MOV, landscape works best), or the example jet in
  [example/jet.mp4](example/jet.mp4) to try it first. To make their own, the blog shows the Higgsfield setup: a
  reference video for the camera move, a storyboard of images, and the prompt.
- The lines to show over it, in order (two to four short lines read best), or let you suggest them from what the
  site is for.
- How long the scroll should feel: the default is 4 screens of scrolling for the whole video.

## 2. Set up the app

1. This folder isn't empty, so `create-next-app` refuses it. Scaffold in a sibling folder:
   `npx create-next-app@latest ../jet-tmp --ts --app --tailwind --eslint --no-src-dir --use-npm --yes`. Move
   everything except `.git`, `.next`, `.gitignore`, `AGENTS.md`, `CLAUDE.md` and `README.md` into this folder, append
   its `.gitignore` to ours, then delete `../jet-tmp`. In `next.config.ts` set `agentRules: false`, or `next dev`
   rewrites this file.
2. [components/jet-scroll.tsx](components/jet-scroll.tsx) is already in place. Import [jet-scroll.css](jet-scroll.css)
   in `app/layout.tsx`, after `globals.css`.
3. Give the body a dark background (`#0b0b0c`) and white text, so the page doesn't flash white around the video.

## 3. Make the frames (free, local)

1. Check `ffmpeg` is installed (`ffmpeg -version`). If not, on macOS it's `brew install ffmpeg`: ask before installing.
2. Run `bash scripts/frames.sh <their video>` (or `example/jet.mp4`). It writes one JPEG per frame to `public/jet/`
   and `jet-scroll.json` in the root, and prints the frame count and total size.
3. Over about 20 MB, the page loads slowly: run it again with fewer frames or a smaller width, for example
   `bash scripts/frames.sh <video> 15 1600`. Under 12 frames per second the scroll starts to look steppy.

## 4. The page

Replace `app/page.tsx` with a page that renders the hero, then one plain section under it so there is somewhere to
scroll to:

```tsx
import JetScroll from "@/components/jet-scroll";
import manifest from "@/jet-scroll.json";

export default function Home() {
  return (
    <main>
      <JetScroll manifest={manifest} length={4} lines={["Line one", "Line two", "Line three"]} />
      <section style={{ minHeight: "100svh", padding: "12vh 6vw" }}>…</section>
    </main>
  );
}
```

Use their lines and their scroll length. The component is a client component; the page stays a server component.

## 5. Check, then hand back

- Run `npm run build`, then the dev server, and give them the local URL.
- Scroll the hero slowly from top to bottom and back: the video should play smoothly both ways, start on its first
  frame, end on its last, and never go blank. Each line should fade in, hold, and hand over to the next; the last
  one stays to the end of the hero. Check a phone-sized window too: the video fills the screen (cropped at the sides,
  never stretched) and the lines wrap without running off the edge.
- If it's too fast or too slow, change `length`. If the lines are hard to read on a bright frame, raise the shade in
  `jet-scroll.css` (`.jet-scroll__pin::after`).
- Stop the dev server when you're done.
- Never deploy, publish, push to a public repo, or commit their video without asking first.
