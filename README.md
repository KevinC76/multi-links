# multi-links

Kevin Chiputra's links page: one screen, plain HTML and CSS plus one small script for the fun parts, no build step.

## Run it

```
npx serve -l 4321 .
```

Then open http://localhost:4321.

## Change it

- Links and the text on each tile: `index.html`, inside `<nav>`.
- The fun: `js/play.js`. Tapping Kevin fires a flash and drops a polaroid (add a square picture to `images/prints/` and a line to `photos` at the top); tapping a phrase throws the emoji in its `data-burst` in `index.html`.
- Colours, glass and fonts: `css/tokens.css`. Layout: `css/style.css`.
- The CV is read from `cv/kevin-chiputra-cv.pdf`. Replace that file to update it. This repository is public, so keep the phone number out; anything else in `cv/` is ignored by git.
- Original photos live in `source/`, also ignored by git. The page uses the smaller copies in `images/`.

## Credits

Sky photograph by Kumiko Shimizu on Unsplash. Icons from Phosphor (MIT). Fonts are Rethink Sans and Gochi Hand (SIL Open Font License, texts in `fonts/`).
