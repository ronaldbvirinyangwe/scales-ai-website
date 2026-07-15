# Scales AI Scroll World Assets

This page is ready to load a chained sequence of desktop and mobile video clips.

## Required clips

Put the desktop masters in `video/01-africa.mp4` through `video/10-cta.mp4`.
Put the mobile beta versions beside them with a `-m.mp4` suffix.

Each scene must use the same African architectural world, indigo/purple night palette,
cinematic lighting, and center-weighted composition so portrait crops retain the subject.

## Camera chain

Use the forward-only scroll-world architecture. Scene 1 starts from its still. Every later
scene starts from the actual last frame of the preceding rendered clip. Each clip ends with
a slow, steady forward drift. This avoids a seam pop or backwards camera stutter.

## Media encoding

Desktop: native 1080p source, H.264, CRF 20, GOP 8, muted, faststart.
Mobile beta: 720p, H.264, CRF 23, GOP 4, muted, faststart.

Use the scroll-world skill pipeline to generate and encode these assets before copying them
into `video/`. The page intentionally shows branded procedural fallback scenes until a clip
successfully loads, so a missing asset never produces a blank page.
