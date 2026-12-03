# Launch Studio by JSS The Print Zone

Single-page site for the brand launch service. Static HTML on GitHub Pages: https://utkarshkalra02.github.io/jss-launch-studio/

- **Packages:** edit the `PACKAGES` block near the bottom of `index.html`. `price:null` shows "quote in 24 hrs"; replace with a number to show "from ₹X".
- **Logo:** `img/mark.svg` (icon), `img/launch-studio-logo.png` / `-lilac.png` (lockup), `img/launch-studio-avatar.png` (1080×1080 profile picture).
- **Fonts:** Dela Gothic One (headlines, logo) and Space Grotesk (body, buttons), bundled in `fonts/` (SIL Open Font License).
- **Animations:** `js/motion-layer.js`. GSAP (intro, box fold, scroll reveals, counters), Anime.js (logo, sparkle burst), Motion (spring hovers, in-view lists). Libraries are bundled in `vendor/`. All motion switches off for visitors with "reduce motion" enabled.
- Photos in `img/` are from jsstheprintzone.com.
