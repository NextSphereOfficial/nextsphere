# NextSphere demo exports — reproducibility notes

The four site-embedded MP4s and posters are rendered locally, not recorded from
the browser and not assembled from source-video crops. The canvas renderer
recreates the visible product UI, chat, typography, labels and animation from
code. The original recording is a read-only visual reference for the actual
host-entered check-in detail and chat exchange; none of its video frames are
included in the outputs. The existing transparent NextSphere logo and the
website's self-hosted Montserrat/Inter fonts are reused.

## Rebuild

From the repository root:

```sh
node scripts/src/render-nextsphere-demos.mjs
```

Optional format-specific commands:

```sh
node scripts/src/render-nextsphere-demo.mjs          # Italian + English landscape
node scripts/src/render-nextsphere-demo-vertical.mjs # Italian + English portrait
```

Requires the existing `@napi-rs/canvas` install, FFmpeg/ffprobe, and the local
font/logo assets. No packages, app workflows, or media dependencies are added.
The renderer uses a disposable `/tmp` directory and removes it on completion.
Outputs are 20 seconds, 24 fps, silent H.264/yuv420p, faststart MP4s; posters
are composed from a canvas frame at 14.4 s. H.264 CRF 21 (landscape) / 22
(portrait) keeps the mostly flat illustrative artwork compact.

Output directory: `artifacts/nextsphere-site/public/media/`

- `nextsphere-demo.mp4` and `nextsphere-demo-poster.jpg` — Italian, 1920×1080
- `nextsphere-demo-vertical.mp4` and `nextsphere-demo-vertical-poster.jpg` — Italian, 1080×1920
- `nextsphere-demo-en.mp4` and `nextsphere-demo-en-poster.jpg` — English, 1920×1080
- `nextsphere-demo-vertical-en.mp4` and `nextsphere-demo-vertical-en-poster.jpg` — English, 1080×1920

The shot-by-shot copy, UI reference decisions and timing are in
`scripts/src/nextsphere-demo-shots.md`. The question/answer values are grounded
in the recording: “Ciao, quando posso fare il check-in?” and its displayed
reply, with the host's “15:00–20:00” information. English is a translated
illustrative version of the same exchange. There are no speed, setup-time or
response-time claims, and no audio is generated.
