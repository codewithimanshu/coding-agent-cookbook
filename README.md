# Coding Agent Cookbook

**Himanshu Kumar** · [Debugging](#recipe-01--the-button-that-wont-click) · [Run the checks](#run-the-checks) · [Contribute](#contribute-a-recipe)

A set of small bugs to solve with Codex or Claude Code. Each recipe gives you a working app, a way to reproduce the problem and a test that can tell a real fix from a convincing screenshot.

<a href="https://codewithimanshu.github.io/coding-agent-cookbook/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/recipe.png">
    <source type="image/webp" srcset="assets/walkthrough.webp">
    <img src="assets/recipe.png" width="100%" alt="The mobile sign-up lesson. A tap is blocked, the invisible layer is revealed, then the repaired button opens the sign-up screen.">
  </picture>
</a>

## Recipe 01 · The button that won’t click

A customer tries to start a free trial. The button looks fine. Pressing Enter works. Tapping the screen does nothing.

**[Try the interactive lesson](https://codewithimanshu.github.io/coding-agent-cookbook/)**  
Download the repository, extract it and open [index.html](index.html) in your browser. There’s no build step, account or API key. GitHub shows the HTML source when you open this file on the repository page. Use the downloaded copy for the interactive demo.

1. Tap **Start free trial** on the phone. Watch the feedback beside the controls.
2. Select **Reveal overlay** and find the element that received the tap.
3. Choose **Apply fix**, then tap the button again. Look for the new screen.
4. Switch between 360, 390 and 430 pixels to retest. **Reset** brings back the bug.

[Open the full exercise](debugging/mobile-signup/README.md) · [Starter](debugging/mobile-signup/starter/index.html) · [Reference solution](debugging/mobile-signup/solution/index.html) · [Regression test](debugging/mobile-signup/tests/verify.mjs)

<details>
<summary><strong>Show the layer that steals the tap</strong></summary>

<img src="assets/inspect.png" width="510" alt="A striped diagnostic overlay spans the trial button. It belongs to the element named reflection.">

The decoration sits above the button on narrow screens. Keyboard activation still works because it goes to the focused button. The repair keeps the decoration and lets pointer events pass through it.

</details>

<details>
<summary><strong>Try the agent challenge</strong></summary>

Duplicate the starter folder as `practice` next to `solution`. Give your agent the [two prompts](debugging/mobile-signup/README.md#agent-prompts) separately. Ask for the evidence before giving it permission to change CSS. Verify its result with `npm run practice`.

</details>

## Run the checks

Use Node.js 22 or newer with npm. Open a terminal in the root of the extracted project. The first setup needs internet access for Playwright and Chromium.

```sh
npm ci
npx playwright install chromium
npm test
npm run lesson
```

The first check tests the unmodified starter and the reference solution offline in Chromium. The second operates the embedded demo at six viewport sizes, checking the controls, resulting screen and horizontal overflow.

| Viewport | Input | Starter | Solution |
| --- | --- | --- | --- |
| 360, 390, 430 px | Touch | Tap blocked | Opens signup |
| 1280 px | Mouse | Opens signup | Opens signup |
| All four | Keyboard | Opens signup | Opens signup |

To replay a 390 px browser trace after `npm test`, run either command locally.

```sh
npx playwright show-trace artifacts/starter-390.zip
npx playwright show-trace artifacts/solution-390.zip
```

The browser simulates touch. Check a physical phone too when adapting this technique to a live product.

## Troubleshooting

- **The starter already works.** At widths above 480 px the decoration is hidden. Try the embedded phone or a narrow browser window.
- **The page looks unstyled.** Extract the entire project and keep its folders together. If local file access is restricted, run `python3 -m http.server 8080 --bind 127.0.0.1` from the project root and open [localhost](http://127.0.0.1:8080/).
- **Chromium is missing.** Run `npx playwright install chromium` after `npm ci`.
- **The copy button says Selected.** Your browser has blocked clipboard writes. Use the keyboard copy shortcut on the selected text.

## Contribute a recipe

Start with one reproducible problem and a minimal example. Include the input, expected and observed outcomes, starter files, a reference fix and a check that fails on the broken behavior. Explain why the fix works. Use fictional data and locally available assets with clear rights. Keep credentials and private logs out of examples and browser traces.

## Credits

The Drift trial screen is a fictional demo. It creates no accounts and makes no purchases. The landscape is original SVG artwork. The bundled [Manrope](assets/Manrope-LICENSE.txt) and [IBM Plex Mono](assets/IBM-Plex-Mono-LICENSE.txt) fonts carry their own licenses.

**Connect with Himanshu Kumar**  
[GitHub](https://github.com/codewithimanshu) · [LinkedIn](https://www.linkedin.com/in/codewithimanshu) · [Instagram](https://instagram.com/codewithimanshu) · [X](https://x.com/codewithimanshu)
