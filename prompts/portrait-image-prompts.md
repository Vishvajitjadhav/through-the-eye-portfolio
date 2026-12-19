# Portrait Image Prompts

The portrait must look like **you**. Always upload a real photo as a reference. Text-only prompts will invent a different face.

The look to match is the approved prototype ([prototypes/landing-concept.html](../prototypes/landing-concept.html)): a film-poster portrait, face mostly in shadow, a crimson rim light, and eyes that catch the light. The camera zooms into one eye, so that eye must be razor sharp.

## Best tools for keeping your likeness

- **Google Gemini (image generation)** or **ChatGPT image generation**: upload your photo and paste the prompt
- **Midjourney**: use your photo as an omni/character reference

## Your reference photo checklist

- Front-facing, eyes open and looking straight into the lens
- Sharp focus on the eyes, good light, no glasses
- Plain background, high resolution (phone portrait mode is fine)

## What changed from the first version

- **No iris image needed.** The iris during the zoom is drawn in code, so it stays sharp at any size.
- **Framing fits the layout.** Your name sits on the right, so you sit in the LEFT half of the frame. Top and bottom 9% are covered by the letterbox bars.
- **Darker mood.** Low-key, mostly shadow; the rim light and the eyes do the talking.

---

## Asset 1: Hero portrait (desktop, 16:9)

```
Using the uploaded photo as the exact identity reference, create a cinematic film-poster portrait of the same man. Keep his face, features, skin tone, hairstyle and eye color identical to the photo; do not beautify or change his ethnicity or age.

Composition: 16:9 landscape, 2560x1440. Head and shoulders, placed in the LEFT half of the frame (face centered at about 30% from the left edge). The right half of the frame is empty dark space for a title. He faces the camera with a calm, confident, intelligent expression and a direct gaze into the lens. Keep the top of the head below the top 10% of the frame and the shoulders running off the bottom edge. Both eyes razor sharp, with visible iris detail.

Lighting: very low-key, dramatic. Deep black background (#07070A). Most of the face falls into soft shadow, with only a faint key light from the front-left. A strong crimson red rim light (#C8323C) traces the right edge of his face, hair, ear and shoulder from behind-right. Clear, small catchlights in both eyes so the eyes glow out of the darkness.

Style: high-end movie poster still, anamorphic lens look, shallow depth of field, fine film grain, muted grade with rich blacks. Black crew-neck or dark charcoal shirt. Faint red-tinted cosmic dust in the dark background, barely visible.

No text, no logos, no watermark, no glasses, no extra people.
```

## Asset 2: Hero portrait (mobile, 9:16)

Same prompt, but replace the composition paragraph with:

```
Composition: 9:16 vertical, 1080x1920. Head and upper chest, horizontally centered, face in the upper half of the frame (eyes at about 32% from the top). The lower 45% of the frame fades into darkness for a title. Direct gaze into the lens. Both eyes razor sharp, with visible iris detail.
```

## Asset 3 (optional): Living portrait loop

Turn Asset 1 into a 5 second seamless loop with an image-to-video tool (Runway, Kling or Google Veo).

```
Subtle cinematic motion only. The man stays still and composed, breathing slowly, with one slow natural blink. The crimson rim light gently breathes brighter and dimmer. Faint dust particles drift slowly in the dark background. Camera locked off, no zoom, no head turn. Seamless loop.
```

Export as MP4 (H.264) and WebM, under 3 MB. Asset 1 stays the poster image and the reduced-motion version.

---

## Delivery

Put the files in a folder and share them:

| File | Size |
|---|---|
| `portrait-desktop.png` | 2560×1440 |
| `portrait-mobile.png` | 1080×1920 |
| `portrait-loop.mp4` (optional) | 5 s loop |

I'll convert them to AVIF/WebP, set the eye coordinates for the zoom, and match the iris color in code to your real eye color.
