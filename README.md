# Facebook Join Post Filter (Chrome Extension)

This extension hides Facebook posts that contain a **Join / Dołącz** call-to-action.

## How it works

- It looks for visible text like `Dołącz` (and selected equivalents in other languages).
- For each match, it climbs up the DOM and scores ancestors using stable signals of a post container:
  - post semantics (`role="article"`, `data-pagelet*="FeedUnit"`)
  - post content markers (`data-ad-rendering-role="story_message"`, `profile_name`)
  - post action menu hints (`aria-haspopup="menu"` + `aria-label` containing post terms)
- If a strong match is found, that post is hidden.
- A `MutationObserver` keeps filtering as new posts load.

## Install (Developer mode)

1. Open Chrome and go to `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select this folder:
   - `d:\sources2\facebook-remover`
5. Open Facebook and refresh the page.

## Files

- `manifest.json` — extension config (Manifest V3)
- `content.js` — filtering logic
- `template.html` — your sample post DOM

## Notes

- Facebook changes DOM structure often. If selectors drift, update `content.js` scoring rules.
- Current filter includes text variants:
  - `dołącz`, `join`, `rejoindre`, `beitreten`, `unisciti`, `unirse`
