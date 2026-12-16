# Interval

A small browser countdown timer built with plain HTML, CSS, and JavaScript.

## Run locally

Open `index.html` in a browser. There are no dependencies to install or build steps to run.

## Use the timer

- Choose 1, 5, 10, or 25 minutes, or enter a whole number from 1 to 99 and select **Set**.
- Select **Start** to begin. Use **Pause** and **Resume** to keep your current place.
- **Reset** restores the selected duration. Changing the duration also stops and resets the countdown.
- When the countdown reaches zero, **Start again** runs the same duration.

## Edit the project

| File | What it controls |
| --- | --- |
| `index.html` | Page structure, labels, and preset buttons |
| `styles.css` | Layout, colors, and the progress ring |
| `timer.js` | Countdown, presets, and timer controls |

The countdown uses a clock deadline, so when a background tab catches up, the display reflects the time that has elapsed.
