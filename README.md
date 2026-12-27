[![Signal 137. Tonight, something is counting. A glowing spiral of amber and blue stars.](cover.jpg)](https://vishwas37.github.io/signal-137/)

**[Play Signal 137](https://vishwas37.github.io/signal-137/)** · [Download the source](https://github.com/vishwas37/signal-137/archive/refs/heads/main.zip)

For 137 years, the last radio dish on the Moon has listened to empty space. Tonight, something is counting.

You have the night shift.

## At the receiver

Follow five transmissions across a galaxy of 10,000 numbered stars. A missing prime is your first clue. Each recovered message gets you closer to the voice on the other end. Eventually, you’ll have to decide whether to answer.

- Choose a numbered star by tapping, clicking, or pressing **1–4** from the highest marker on the screen to the lowest.
- **Show hint** offers a nudge. You can guess freely.
- The **Logbook** keeps the messages and explains the maths after each discovery. Both endings are available without replaying all five puzzles.
- Open the **Star atlas** at any time. Tap near a star or enter a position from 1 to 10,000. Try your birthday as a day of the year.
- Sound is optional and starts off. The radio effects are made in the browser.

## Behind the sky

The story and the stars’ positions are fictional. Their numbers are real.

[signals.js](docs/signals.js) uses the sieve of Eratosthenes to find every prime through 104,729. Starting at 2, each unmarked number joins the list. Multiples of that number, starting at its square, are marked off. The result is exactly 10,000 primes. This file also contains the story and answers, so play first if you want to keep the mystery intact.

[sky.js](docs/sky.js) assigns each prime a point in a tilted spiral galaxy. The prime seeds the placement, colour and brightness. Twenty story stars have fixed positions to keep the interactive markers apart. Layers of procedural noise form the dust lanes. The entire map is drawn on a canvas.

[receiver.js](docs/receiver.js) runs the puzzles, atlas and logbook. Progress is a single number in local storage when available. Restart from the logbook to clear it. No accounts, analytics, remote assets or API keys are needed.

## Run it locally

Open **docs/index.html** in a modern browser or run `python3 -m http.server 8000 --directory docs` and visit [localhost:8000](http://localhost:8000/).

Run `node --test` with Node.js 20 or later. The tests independently check the full catalogue by trial division, verify each puzzle has one answer and check the map coordinates and marker spacing.
