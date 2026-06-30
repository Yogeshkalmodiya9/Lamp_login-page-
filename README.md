# Premium Interactive Lamp Login Page

A cinematic, responsive lamp-controlled login page built with plain HTML, CSS, and vanilla JavaScript.

## Features

- Draggable pull string with pointer and touch support
- Lamp swing physics with gradual damping
- Warm light cone, ambient glow, floor reflection, vignette, and dust particles
- Flickering lamp-on transition
- Glassmorphism login card with floating labels
- Password show/hide control
- Remember me, forgot password, divider, and Google button
- Ripple button clicks, loading sign-in state, and portfolio transition
- Keyboard focus states and ARIA labels
- Responsive layout for desktop and mobile

## Files

- `index.html` - semantic page structure
- `style.css` - layout, visual design, responsive rules, and animation styles
- `script.js` - lamp interaction, physics, particles, validation, and transitions
- `README.md` - project overview

## Run

Open `index.html` directly in a browser, or serve the folder with any static server.

```bash
npx serve .
```

## Interaction

Pull the yellow switch downward to toggle the lamp. When the light turns on, the login card appears. Submit valid credentials to trigger the loading state and transition into the portfolio homepage.
