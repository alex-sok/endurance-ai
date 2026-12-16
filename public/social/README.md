# Homepage sharing assets

The current preview is `app/opengraph-image.jpg` with its accessible description
in `app/opengraph-image.alt.txt`. Next.js supplies both Open Graph and Twitter
image tags from these files.

The 1200 × 630 JPEG uses a twilight variation of `public/modern-city-industry-concept.jpg`.
The original `public/endurance-logo-white.png` is centered at 534px wide, 112px
from the top, so it stays inside a square center crop. The homepage artwork
is unchanged.

## Previous preview assets

- `homepage-sunrise.jpg`: 1200 × 630 center crop of
  `public/artfield/assets/hopeful-sunrise.png`, resized with nearest-neighbor
  sampling and encoded at JPEG quality 88 with mozjpeg (169,534 bytes).
- `endurance-wordmark-ink.png`: the alpha silhouette of
  `public/artfield/assets/endurance-logo-white.png`, resized to 548px wide
  and filled with the homepage ink color `#193b51` (15,344 bytes).
- The previous card used Geist Regular from the official `geist@1.5.1` package.
  Its local TTF and SIL Open Font License are in `public/fonts/`.
