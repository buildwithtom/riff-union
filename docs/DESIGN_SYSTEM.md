# Design system

An independent music publication and a working musician's printed practice sheet guide the layout. The wordmark, electric-guitar print, original exercise and typographic hierarchy carry the identity. Use the internal `/design-system/` route to inspect specimens against the live tokens at different widths and appearance settings.

## Start at 320 CSS pixels

Design the reading order and primary action for a musician holding a phone in one hand. The base layout stacks the introduction, illustration and practice sheet. Two bars per row keep the full progression readable. At 42rem the sheet can show four bars across, including on a landscape phone. At 48rem the hero gains a second column. The shell and specimen use the space available at 50rem. The shared masthead retains native, labeled theme selection on small screens.

Keep the base stylesheet functional without a width query. Use minimum-width queries to add columns or enlarge secondary detail. Use fluid type and gutter tokens throughout. The viewport permits zoom and extends to the display edges. Section padding consumes the safe-area tokens, the shell accommodates the dynamic viewport height and documents scroll naturally in landscape. Visible focus and 44 × 44 CSS-pixel touch targets apply to core controls. Keep practice content and actions available with touch, keyboard and screen readers in every orientation.

The small-screen illustration omits the grain filter. The internal reference link has prefetch disabled, and fonts load from the same origin as the HTML. Review network and CPU costs on mobile when changing artwork or adding client code. CI verifies representative phone and tablet behavior in WebKit and Chromium, touch targets, short viewport resizing, simulated insets, and reflow. Confirm actual browser chrome, assistive technology and thumb reach on hardware during release validation.

## Color roles

| Role                         | Union Press | Dark Performance |
| ---------------------------- | ----------- | ---------------- |
| Canvas                       | `#F5F0E6`   | `#191A17`        |
| Surface                      | `#E9E1D3`   | `#292B25`        |
| Primary ink                  | `#1D1C19`   | `#F5F0E6`        |
| Brand, primary action, focus | `#AD3828`   | `#FF775E`        |
| Primary action label         | `#FFFFFF`   | `#191A17`        |
| Muted text                   | `#685F54`   | `#B3AEA2`        |
| Success                      | `#326634`   | `#90C99C`        |
| Warning                      | `#795717`   | `#E4BE6F`        |
| Danger                       | `#953421`   | `#FF9585`        |

Use the brand token for keyboard focus and active chord emphasis. Secondary ink represents inactive chords. Disabled text inherits the muted token. Keep disabled state programmatically exposed. The muted border separates decorative sections, while `--color-border-control` identifies interactive controls against the surface.

The approved light stone, `#71695F`, reaches only 4.16∶1 on sand. Darkening the muted text to `#685F54` yields 4.82∶1 there. The primary label/action pairs reach 6.23∶1 in Union Press and 6.70∶1 in Dark Performance. Ratios use WCAG relative luminance and refer to opaque solid pairs. Evaluate every additional foreground/background combination in its actual context. Reserve fixed print inks for artwork. Distinguish choice, status and disabled controls through labels or shape as well as color. [WCAG 2.2 quick reference](https://www.w3.org/WAI/WCAG22/quickref/)

## Typography and language

Fraunces brings visible stroke contrast and expressive serifs to display headlines. The functional UI uses a system sans stack for familiar letterforms and low transfer cost. A system monospace stack aligns notation and musical metadata. Noto Sans Malayalam supports Malayalam text, including conjuncts. Use the proper language attribute on passages and allow labels to wrap without splitting graphemes.

Serve the Fraunces Latin and Noto Sans Malayalam subsets locally. Retain the copyright and SIL Open Font License 1.1 notices with each distributed font. System fallbacks use fonts available on the device. [Fraunces upstream](https://github.com/google/fonts/tree/main/ofl/fraunces) · [Noto Sans Malayalam upstream](https://github.com/google/fonts/tree/main/ofl/notosansmalayalam) · [SIL Open Font License](https://openfontlicense.org/open-font-license-official-text/)

## Working with tokens

Use semantic properties such as `--color-text-primary`, `--color-surface`, `--color-action-primary-text`, `--font-display`, `--font-ui` and `--font-mono`. Define new shared measurements and interaction roles in `src/styles/`. Component CSS Modules own layout and local composition. Keep screen-reader order logical when desktop columns collapse. Give headings room to scale with text zoom and chord cells room to wrap.

Union Press is the first-visit default. Dark Performance changes the color scheme. System follows the OS preference and responds to changes. The preference persists locally when browser storage is available. A future performance mode may also change controls, density or page behavior and should have its own setting.

## Interaction review

Use native controls with meaningful labels, visible focus, a bypass link and generous touch targets. Keep essential context available with reduced motion. Give meaningful illustrations text alternatives and hide redundant visual marks from assistive technology. Validate normal text at 4.5∶1, large text and meaningful UI boundaries at 3∶1, and reflow at 320 CSS pixels. Automated validation supplements keyboard, screen-reader and real-device review. [WCAG 2.2 quick reference](https://www.w3.org/WAI/WCAG22/quickref/)
