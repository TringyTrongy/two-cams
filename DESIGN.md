---
name: Two Cams
description: A name, written by two metal discs on a dusty rose bench.
colors:
  rose: "#e3a3b2"
  rose-light: "#f1c6d0"
  wine: "#4a1427"
  wine-deep: "#7d3148"
  card: "#fffdf8"
  white: "#ffffff"
  ink: "#1b2350"
  trace: "#d3145a"
typography:
  display:
    fontFamily: "Federo, Georgia, serif"
    fontSize: "clamp(3rem, 6vw, 5.2rem)"
    fontWeight: 400
    lineHeight: 1.05
  headline:
    fontFamily: "Federo, Georgia, serif"
    fontSize: "1.9rem"
    fontWeight: 400
    lineHeight: 1.05
  field:
    fontFamily: "Federo, Georgia, serif"
    fontSize: "1.9rem"
    fontWeight: 400
    lineHeight: 1.2
  lede:
    fontFamily: "Cabin, system-ui, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 400
    lineHeight: 1.4
  body:
    fontFamily: "Cabin, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  button:
    fontFamily: "Cabin, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1
rounded:
  sm: "3px"
components:
  button:
    textColor: "{colors.wine}"
    typography: "{typography.button}"
    rounded: "{rounded.sm}"
    padding: "0 1.1rem"
    height: "2.75rem"
  button-hover:
    backgroundColor: "{colors.rose-light}"
  button-main:
    backgroundColor: "{colors.wine}"
    textColor: "{colors.white}"
  button-main-hover:
    backgroundColor: "{colors.wine-deep}"
  name-field:
    backgroundColor: "{colors.card}"
    textColor: "{colors.wine}"
    typography: "{typography.field}"
    rounded: "{rounded.sm}"
    padding: ".35rem .7rem"
    width: "100%"
---

# Design System: Two Cams

## Overview
**Creative North Star: "The Repairer's Bench"**

One brass machine, seen face on, on a dusty rose bench in the afternoon. The machine is the page: the card it writes on is at the top, the discs are at the bottom, and the controls sit beside it in plain flat HTML. Below the bench, a single reading column on a paler rose explains how it works.

The machine is drawn with metal gradients and cast shadows. The interface around it is flat: wine outlines, one solid button style, native range inputs and a checkbox.

**Key Characteristics:**
- Depth belongs to the mechanism, not to the interface.
- Two levers, two colours: blued steel on the left, brass on the right.
- First person, plain copy. Results are stated as text.
- The page stands still when the device asks for reduced motion, and can be turned by hand.

## Colors
A dusty rose ground with wine as the only interface colour.

### Primary
- **Wine** (`wine`): text, headings, borders, focus ring, range and checkbox accent, solid button.
- **Deep Wine** (`wine-deep`): solid button hover; the bridge that holds the pivots and shaft.

### Neutral
- **Dusty Rose** (`rose`): page and bench background, `theme-color`.
- **Pale Rose** (`rose-light`): article background and outline button hover.
- **Card White** (`card`): the writing card, the name field, the read-so-far line on the discs.
- **White** (`white`): text on the solid button.

### Machine materials (canvas only)
These live in `src/view.js` and are not interface tokens.
- **Blued steel:** `#26344f`, `#5f7ba6`, `#33466a`, `#7c97bd`; rim `#8ba6cb` (disc) or `#a9c0df` (lever, rod).
- **Brass:** `#a9782a`, `#f0cd78`, `#c08d34`, `#f8e2a0`; rim `#8a5f1c` (disc) or `#fff0bd` (lever, rod).
- **Red lift disc:** `#8d2f47`, `#c5617a`; rim `#f0b3c1`.
- **Hardware:** screws and hub `#d9dde2` with `#565d68`; rollers `#f4f6f8` with `#4b5260`; spring `#eef1f5`.
- **Blue-black ink** (`ink`): the written line, a signature being drawn, the pen body.
- **Trace red** (`trace`): where the pen should have gone, the worst-error ring, and the roller contact dot while writing. The dot is `#8a8f99` while the pen is lifted.
- **Placeholder:** `#8b6470` for "Sign here".

### Named Rules
**The Matching Metal Rule.** A lever, its disc and its rod share a metal: left is blued steel, right is brass.

## Typography
**Display font:** Federo (Georgia, serif). Title, headings and the name being typed.
**Body font:** Cabin (system-ui, sans-serif). Everything else, at 400 and 600.

Both are self-hosted WOFF2 files with `font-display: swap`.

### Hierarchy
- **Display:** the page title, fixed at 2.7rem in the compact layout.
- **Headline:** article `h2`, with margin `2.4rem 0 .6rem`.
- **Field:** the name input.
- **Lede:** the line under the title, max 26rem (1.05rem compact).
- **Body:** text and controls. `b`, `strong`, the field label and the status line are 600.
- **Footer:** .95rem.

Headings use `text-wrap: balance`. On the card, the canvas placeholder is Cabin 600 at 8 drawing units.

## Layout
- **Bench:** two-column grid, `minmax(0, 1.25fr) minmax(20rem, 1fr)`, with the canvas on the left and the title and controls on the right. Height `max(100svh, 46rem)`, max width 84rem, column gap `clamp(1.5rem, 4vw, 4rem)`, padding `1.5rem clamp(1rem, 4vw, 4rem)`.
- **Controls:** max 27rem. Sliders are a label and track grid (11.5rem label column, .8rem gap, min height 2.4rem). Buttons wrap with a .6rem gap.
- **Article:** children centred at max 40rem.
- **Compact** (`max-width: 820px` or `max-height: 520px`): one column, canvas height `min(62svh, 132vw)`, slider labels 10.5rem. Up to 820px wide in landscape, the canvas is `92svh`.
- **Canvas:** the machine scales to fit a fixed millimetre box. While signing, the view zooms to the card.

## Elevation & Depth
The interface has no shadows. Page areas separate by flat tone (rose, then pale rose).

On the canvas, every raised part casts a warm shadow, `rgba(70,20,35,.34)`, falling down and to the right, with offset and blur scaled with the drawing. The pen signals lifting by growing slightly and casting its shadow further away.

Metal is shaded with conic gradients on discs and linear gradients on levers and rods. The disc highlights stay fixed in the light while the disc turns.

## Shapes
Interface corners are barely rounded (`rounded.sm`), with 2px wine borders on buttons and the name field. The card has a 2-unit corner radius. Machine parts take their outlines from their mechanics: cut disc edges, six round holes per cam disc, levers as a tight band around their pivots, round-ended rods.

## Components

### Buttons
- **Outline (default):** transparent, 2px wine border, at least 2.75rem tall. Hover fills pale rose.
- **Main:** solid wine with white text, hover deep wine. Used for "Cut the discs" and "Save the drawings".
- **Focus:** 3px solid wine outline, 3px offset, shared by all focusable elements.

### Name field
Full width, card white, 2px wine border, Federo at 1.9rem, under a 600 weight label. Limited to 28 characters in the input, and the machine writes at most 20.

### Sliders and checkbox
Native controls with `accent-color` set to wine. Sliders are 2.4rem tall and show the current value in bold in the label. The checkbox is 1.25rem inside a 2.75rem row.

### Status and verdict
The status line reserves 1.5em and the verdict 4.7em, so the controls do not jump when text changes. A visually hidden live region announces newly cut discs.

### Sign mode
The canvas shows only the blank card. Sliders, checkbox, verdict, run and save are hidden, and "Cut the discs", "Clear" and "Cancel" appear.

### The machine
The signature component: the card, bridge, two cam discs, lift disc, levers, rollers, spring, rods and pen. One turn takes 14s and the finished writing holds for 2.6s. Dragging the discs turns them by hand. In forced colours mode the canvas keeps its own colours on rose.

## Do's and Don'ts

### Do:
- **Do** use wine for all interface text, borders, focus and control accents.
- **Do** keep touch targets for buttons and the checkbox row at 2.75rem or more.
- **Do** state results in words next to the drawing, and keep the canvas `aria-label` current.
- **Do** keep the pen's path tied to the discs as cut, and say by how much it is off.
- **Do** keep a still state for reduced motion and a way to turn the machine by hand.

### Don't:
- **Don't** add shadows or gradients to the HTML interface.
- **Don't** use the metal colours or trace red for buttons or text.
- **Don't** swap the metals between sides.
