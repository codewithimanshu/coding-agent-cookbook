[← Coding Agent Cookbook](../../README.md)

# The button that won’t click

You’re reviewing a fictional sound app called Drift. A screenshot looks perfect. The trial button even works when you press Enter. On mobile, a tap leaves you on the same screen.

## Reproduce it

1. After downloading and extracting the full project, open the [interactive lesson](../../index.html) in a browser. Keep the folder structure intact.
2. Tap **Start free trial** inside the phone at all three widths. Check the feedback after each tap.
3. Open the [starter](starter/index.html) in a desktop browser window wider than 480 px. Click the same button.
4. Compare the results with the button focused and Enter pressed. Which input methods work?

## Agent prompts

Duplicate `starter` as `practice` in this folder. Keep the starter unchanged for comparison. On macOS or Linux you can run the following once from the repository root.

```sh
cp -R debugging/mobile-signup/starter debugging/mobile-signup/practice
```

Use either Codex or Claude Code with access to a browser and the local project. Start a fresh session for each agent if you want to compare results.

### 1. Diagnose

> Open debugging/mobile-signup/practice/index.html at 360, 390, 430 and 1280 pixels wide. Use a real tap on the three mobile viewports and a mouse on desktop. Which element receives input at the center of Start free trial? Compare that with pressing Enter on the focused button. Explain the difference and show the evidence before changing anything. Leave the reference solution closed.

### 2. Repair and verify

> Change only the CSS in practice/index.html. Preserve the reflection, button text and desktop layout. Repeat the checks without forced clicks. For every viewport, verify that Sign up becomes visible and the URL ends in #signup. Report any checks you could not run. Show me the smallest diff that fixed the bug.

## Check the result

After [setup](../../README.md#run-the-checks), run `npm run practice` from the repository root. The unchanged practice copy should fail at all three mobile widths. A successful repair should pass every width, including desktop and keyboard controls. Run `npm test` to compare the untouched starter against the reference solution.

<details>
<summary><strong>Reveal the fix and the reasoning</strong></summary>

The [mobile stylesheet](app.css) turns on a transparent decorative element at widths of 480 px and below. It spans the bottom of the screen. A tap hits the decoration instead of the button. The focused button can still receive keyboard activation.

```diff
 .reflection {
-  pointer-events: auto;
+  pointer-events: none;
 }
```

Only the decoration should ignore pointer input. Disabling pointer input on its container would also risk disabling interactive children. Compare the [starter](starter/index.html) with the [solution](solution/index.html).

The test uses browser coordinates at the center of the rendered button and checks which element occupies that point. Calling a button’s JavaScript click method directly would bypass hit testing.

</details>

## Take it further

Test the boundary at 480 and 481 px. Move the decoration down until it covers only the lower edge of the button. How would you change the test to catch that partial overlap?
