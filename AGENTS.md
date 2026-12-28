# Agent instructions for the Lesson Llama project

Lesson Llama's website and blog: an Astro site, built statically and deployed to https://lessonllama.app by Cloudflare. Every push or merge to `main` goes live automatically.

This repository is public. Never commit keys, tokens or personal details.

## Blog

Posts are Markdown files in `src/content/blog/<slug>.md`, with cover photos in `public/blog-images/<slug>.jpg`.

- **How to write and publish a post:** follow `automation/weekly-post.md`. It holds the writing rules, frontmatter, photo credits, social posts and publishing steps, and applies to posts written by hand too.
- **What to write about:** `automation/topics.md`.
- **Check a post:** `node scripts/check-post.mjs <slug>`, then `npm run build`.

New posts go through a pull request, and the owner approves each one before it is merged. The scheduled task never merges or posts to social media by itself.

The earlier automation (the Hermes server, Telegram messages, Hashnode and `scripts/draft_to_repo.py`) is retired. Do not use it.

## Style

- Audience: international school teachers (IB MYP, IGCSE, A-Level, AP, Australian and Canadian curricula).
- Tone: practical, friendly and direct, as Lucy the Llama. Helpful, not salesy.
- Lesson Llama is pre-launch. Point readers to the waitlist, never to a signup or login. The blog page template already adds the waitlist link.
- Name curricula and frameworks accurately. Never invent standards, statistics or experience.

## Legal pages

`legal/privacy.md` and `legal/terms.md` are the live policies. Change them only when the owner asks.

## Project commands

- `npm run dev`: local dev server
- `npm run build`: production build (also validates the blog posts)
