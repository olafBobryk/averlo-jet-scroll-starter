# Jet scroll starter

A full-screen video hero that plays as you scroll: forwards down the page, backwards back up, with your lines fading
in over it. It's the private jet scroll from the Higgsfield blog
[Private jet scroll: the storyboard and the prompt](https://higgsfield.ai/@nikiaroca/blogs/private-jet-scroll-the-storyboard-and-the-prompt).

## Use it

Generate your video (the blog shows how), then paste this into your coding agent (Claude Code, Codex or Cursor):

```
Clone https://github.com/olafBobryk/averlo-jet-scroll-starter and follow its AGENTS.md to set up my scroll-driven video hero. Use my video and these lines over it: [your lines]. Show me a local preview I can scroll through. Ask me before installing anything, spending credits or publishing.
```

## What's here

- [AGENTS.md](AGENTS.md): the setup steps your agent follows.
- [components/jet-scroll.tsx](components/jet-scroll.tsx): the hero. No dependencies beyond React.
- [jet-scroll.css](jet-scroll.css): its styles.
- [scripts/frames.sh](scripts/frames.sh): turns your video into the frames it draws, locally and free (needs ffmpeg).
- [example/jet.mp4](example/jet.mp4): the raw jet from the blog, to try it before you have your own.

## Example video

`example/jet.mp4` is the raw jet result from the blog, generated on Higgsfield. Use it to try the starter.
