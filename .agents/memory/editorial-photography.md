---
name: Editorial photography
description: Approved event-photo use and privacy-preserving image preparation for the blog.
---

For the Property Days article, the user approved the attendee badge as cover and the auditorium as context, with recognizable people obscured, including speakers and reflections. Publish only optimized derivatives, not originals.

**Why:** The user raised privacy concerns and explicitly approved this conservative selection before integration.

**How to apply:** Inspect derivatives visually at useful resolution, include reflections when assessing recognizable people, and keep personal metadata and original uploads out of public build files. Do not treat attendance at an event as permission for arbitrary advertising use.

When applying selective blur in ImageMagick, explicitly convert the grayscale selection into the blurred overlay's opacity before compositing it over the original.

**Why:** A mask carrying an opaque alpha channel can make a three-image composite blur the whole photo instead of the selected areas.

**How to apply:** Use explicit CopyOpacity and Over composition, then inspect the resulting image; a successful command does not prove that its masking worked.
