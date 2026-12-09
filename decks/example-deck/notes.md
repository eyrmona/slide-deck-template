# Presenter notes · Example deck

Edit this file to change what the presenter view shows. Each `## <number>` heading starts the notes
for that slide (the words after the number are just a reminder). `Speaker:` and `Minutes:` are optional.
Write the notes in plain Markdown: paragraphs, `-` lists, **bold**, *italic* and `code`.
Wrap something to do (not say) in double brackets, like [[Switch to the demo]], to show it as a cue.
Run `npm run build` (or keep `npm run dev` running) and refresh the presenter view to see changes.

## 1 · Cover
Speaker: Speaker One
Minutes: 1

Welcome the audience and introduce yourselves.

One line on what the talk covers. [[Example cue]] marks something to do, not say.

## 2 · Agenda: numbered list + pull quote
Speaker: Speaker One
Minutes: 1

Walk through the three topics. Mention who presents which part.

## 3 · Section divider
Speaker: Speaker One
Minutes: 0.25

Section one. Move straight on.

## 4 · Three cards
Speaker: Speaker One
Minutes: 1.5

Introduce each card briefly:

- **First idea**: one sentence on why it matters
- **Second idea**: one sentence on why it matters
- **Third idea**: one sentence on why it matters

Then land the line at the bottom.

## 5 · Two columns: text and code
Speaker: Speaker One
Minutes: 1.5

Talk through the points, then compare the two code samples.

## 6 · Process flow
Speaker: Speaker Two
Minutes: 1.5

Walk the flow left to right, and spend most of the time on the key step.

## 7 · Diagram
Speaker: Speaker Two
Minutes: 1

Trace the path through the diagram. Edit the Mermaid source inside the slide to change it.

## 8 · Code + live terminal
Speaker: Speaker Two
Minutes: 1.5

Let the terminal play. Edit its script in `SCRIPTS` in `src/html-deck.js`.

## 9 · Animation: ASCII scene
Speaker: Speaker Two
Minutes: 1

Any slide can carry SVG or CSS animation. This one is plain text: a cat walks in from the left and adds a brick to the pile, then a dog walks in from the right and takes it away, on a loop.

Animations run only while their slide is shown, and hold still for people who prefer reduced motion. The scene lives in `drawScene` in `src/html-deck.js`.

## 10 · Interactive: tic-tac-toe
Speaker: Speaker Two
Minutes: 1.5

Invite someone up, or play a round yourself. The deck misses a block now and then, so it can be beaten.

## 11 · Live demo break
Speaker: Speaker Two
Minutes: 3

[[Switch to the demo]] Keep it to about three minutes.

[[Switch back to the deck]]

## 12 · Thank you
Speaker: Both speakers
Minutes: 0.5

Thank the audience and take questions.
