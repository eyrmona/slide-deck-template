// Live pieces for HTML-authored decks.
//   [data-terminal="<script>"]  a terminal that plays a scripted session and loops
//   [data-ascii-scene]          a looping ASCII scene: a cat brings a brick, a dog takes it away
//   [data-tictactoe]            a game of tic-tac-toe against the deck
//   [data-walkthrough="<page>/"] a button that opens a page over the deck
//   .hd-diagram > script[type="text/x-mermaid"]  a Mermaid diagram drawn in the deck's greys
(() => {
  const scriptUrl = document.currentScript?.src || location.href;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Run `start` while the element's slide is on screen and `stop` when it is hidden.
  // Outside a deck (the landing-page thumbnail) it gets the still version.
  function whileShown(node, start, stop, still) {
    const frame = node.closest('.slide-frame');
    if (!frame) { still(); return; }
    frame.addEventListener('deck-slide-shown', start);
    new MutationObserver(() => { if (frame.hidden) stop(); }).observe(frame, { attributes: true, attributeFilter: ['hidden'] });
    if (!frame.hidden) start();
  }

  // ---------------------------------------------------------------- terminal
  // Scripted sessions for [data-terminal="<name>"]. Each step is one of:
  //   { cmd, prompt }            type a command after a prompt
  //   { out, wait }              print a line (HTML), then pause `wait` ms
  //   { select, options, path }  an arrow-key menu; the cursor moves along `path`
  //   { input, value }           a text prompt that gets typed into
  //   { spin, done, ms }         a spinner, then a ✔ line
  //   { prompt, end: true }      the final prompt with a blinking cursor
  // Output classes: t-b (bold), t-accent, t-dim, t-ok, t-err, t-warn, t-add.
  const ME = '~ % ';
  const SCRIPTS = {
    example: {
      title: 'Terminal — example',
      label: 'Animated terminal: a command runs, asks which option to use and a name, '
        + 'shows progress for a few steps, then reports that it is done.',
      steps: [
        { cmd: 'npx example-tool', prompt: ME },
        { out: '' },
        { out: '  <span class="t-accent t-b">example-tool</span>' },
        { out: '  <span class="t-dim">A one-line description of the tool</span>', wait: 500 },
        { out: '' },
        { select: 'Pick an option', options: [
          ['Option one', 'What option one does'],
          ['Option two', 'What option two does'],
        ], path: [1] },
        { input: 'Project name', value: 'my-project' },
        { out: '' },
        { spin: 'Doing the first thing…', done: 'First thing done' },
        { spin: 'Doing the second thing…', done: 'Second thing done', ms: 1400 },
        { out: '<span class="t-ok">✔</span> A step that finished instantly', wait: 220 },
        { out: '<span class="t-warn">!</span> A warning worth noticing', wait: 220 },
        { out: '<span class="t-err">✖</span> An error, for contrast', wait: 220 },
        { out: '' },
        { out: '<span class="t-ok t-b">Done!</span> Next steps:' },
        { out: '  <span class="t-accent">cd my-project</span>' },
        { out: '' },
        { prompt: ME, end: true },
      ],
    },
  };

  function terminal(host) {
    const script = SCRIPTS[host.dataset.terminal];
    if (!script) return;
    host.classList.add('hd-term');
    host.setAttribute('role', 'img');
    host.setAttribute('aria-label', script.label);
    host.innerHTML = `
      <div class="hd-term__bar" aria-hidden="true"><i></i><i></i><i></i><span>${esc(script.title)}</span></div>
      <div class="hd-term__body" aria-hidden="true"><div class="hd-term__lines"></div></div>`;
    const linesEl = host.querySelector('.hd-term__lines');
    const body = host.querySelector('.hd-term__body');
    new ResizeObserver(() => { body.scrollTop = body.scrollHeight; }).observe(linesEl);
    const CURSOR = '<span class="t-cursor"></span>';

    let run = 0; // bumping this cancels the session in progress
    const sleep = (ms, id) => new Promise((res, rej) => setTimeout(() => (id === run ? res() : rej(new Error('stop'))), ms));
    const add = (html = '') => { const d = document.createElement('div'); d.innerHTML = html || '&nbsp;'; linesEl.append(d); return d; };

    async function play(id, fast) {
      const t = (ms) => (fast ? Promise.resolve() : sleep(ms, id));
      linesEl.textContent = '';
      for (const s of script.steps) {
        if (id !== run) return;
        while (linesEl.children.length > 80) linesEl.firstChild.remove();
        if ('out' in s) { add(s.out); await t(s.wait ?? 90); }
        else if (s.cmd) {
          const line = add(esc(s.prompt) + CURSOR);
          await t(700);
          for (let i = 1; i <= s.cmd.length; i += 1) { line.innerHTML = esc(s.prompt) + esc(s.cmd.slice(0, i)) + CURSOR; await t(40 + Math.random() * 50); }
          await t(450);
          line.innerHTML = esc(s.prompt) + esc(s.cmd);
          await t(400);
        } else if (s.select) {
          // An inquirer-style list: the cursor moves along `path`, then the
          // prompt collapses into its answer.
          const block = add();
          let at = 0;
          const draw = () => {
            const desc = s.options[at][1];
            block.innerHTML = [`<span class="t-accent">?</span> <span class="t-b">${s.select}</span>`,
              ...s.options.map(([o], i) => (i === at ? `<span class="t-accent">❯ ${esc(o)}</span>` : `  ${esc(o)}`)),
              desc ? `<span class="t-dim">  ${esc(desc)}</span>` : null].filter((x) => x !== null).join('\n');
          };
          draw();
          await t(1300);
          for (const target of s.path) {
            while (at !== target) { at += target > at ? 1 : -1; draw(); await t(380); }
            await t(700);
          }
          await t(350);
          const note = s.note ? ` <span class="t-dim">· ${esc(s.note)}</span>` : '';
          block.innerHTML = `<span class="t-ok">✔</span> <span class="t-b">${s.select}</span> <span class="t-accent">${esc(s.options[at][0])}</span>${note}`;
          await t(300);
        } else if (s.input) {
          const line = add();
          const head = `<span class="t-accent">?</span> <span class="t-b">${s.input}</span> `;
          line.innerHTML = head + CURSOR;
          await t(600);
          for (let i = 1; i <= s.value.length; i += 1) { line.innerHTML = head + esc(s.value.slice(0, i)) + CURSOR; await t(45 + Math.random() * 55); }
          await t(500);
          line.innerHTML = `<span class="t-ok">✔</span> <span class="t-b">${s.input}</span> <span class="t-accent">${esc(s.value)}</span>`;
          await t(300);
        } else if (s.spin) {
          const line = add();
          const frames = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
          const end = s.ms ?? 1000;
          for (let n = 0; n * 80 < end && !fast; n += 1) { line.innerHTML = `  <span class="t-accent">${frames[n % frames.length]}</span> <span class="t-dim">${esc(s.spin)}</span>`; await t(80); }
          if (s.quiet) line.remove();
          else line.innerHTML = `<span class="t-ok">✔</span> ${esc(s.done)}`;
          await t(200);
        } else if (s.end) {
          add(esc(s.prompt) + CURSOR);
        }
      }
      if (fast) return;
      await t(6000);
      play(id, false).catch(() => {}); // loop
    }

    whileShown(host,
      () => { run += 1; play(run, reduceMotion).catch(() => {}); },
      () => { run += 1; },
      () => { run += 1; play(run, true).catch(() => {}); });
  }

  // ---------------------------------------------------------------- ascii scene
  // [data-ascii-scene]: a looping ASCII scene. A cat walks in from the left with a brick on
  // its head and adds it to the pile in the middle, then walks back out. A dog walks in from
  // the right, takes the brick off the top of the pile, and carries it away. Then it starts again.
  // The scene is a grid of characters, redrawn every tick while its slide is shown.
  const SCENE = { cols: 56, rows: 5, tick: 110 };
  const BRICK = '[o o]';
  const PILE_X = 28; // the pile's centre column
  const STOP = PILE_X - 16; // where the cat stops, one column short of the pile's left side
  const STOP_RIGHT = PILE_X + 8; // where the dog stops, one column short of the pile's right side
  const ACTORS = {
    cat: {
      body: (happy, legs) => [String.raw` /\_/\ `, happy ? '( ^.^ )' : '( o.o )', ' > ^ < ', legs ? String.raw` /   \ ` : ' |   | '],
      tail: () => '~',
    },
    dog: {
      body: (happy, legs) => [String.raw` /^ ^\ `, happy ? '/ ^ ^ \\' : '/ o o \\', String.raw`V\ Y /V`, legs ? String.raw` /   \ ` : ' |   | '],
      tail: (step) => (step % 2 ? '~' : '-'), // wagging
    },
  };

  // The whole loop as a list of frames: { who, x, dir, happy, carry: {x, y} | null, top }.
  function sceneTimeline() {
    const frames = [];
    const push = (f, n = 1) => { for (let i = 0; i < n; i += 1) frames.push({ ...f }); };
    // The brick's path from a walker's head (at column `from`) to the top of the pile.
    const pathFrom = (from) => {
      const path = [];
      const step = from < PILE_X - 2 ? 2 : -2;
      for (let x = from; (step > 0 ? x < PILE_X - 2 : x > PILE_X - 2); x += step) path.push({ x, y: 0 });
      path.push({ x: PILE_X - 2, y: 0 }, { x: PILE_X - 2, y: 1 }, { x: PILE_X - 2, y: 2 });
      return path;
    };

    // The cat comes in from the left and brings a brick.
    for (let x = -9; x <= STOP; x += 1) push({ who: 'cat', x, dir: 1, carry: { x: x + 2, y: 0 }, top: false });
    push({ who: 'cat', x: STOP, dir: 1, carry: { x: STOP + 2, y: 0 }, top: false }, 3);
    for (const p of pathFrom(STOP + 2)) push({ who: 'cat', x: STOP, dir: 1, happy: true, carry: p, top: false });
    push({ who: 'cat', x: STOP, dir: 1, happy: true, carry: null, top: true }, 8);
    for (let x = STOP; x >= -10; x -= 1) push({ who: 'cat', x, dir: -1, carry: null, top: true });
    push({ who: null, top: true }, 8);

    // The dog comes in from the right and takes it away.
    for (let x = SCENE.cols; x >= STOP_RIGHT; x -= 1) push({ who: 'dog', x, dir: -1, carry: null, top: true });
    push({ who: 'dog', x: STOP_RIGHT, dir: -1, carry: null, top: true }, 4);
    for (const p of pathFrom(STOP_RIGHT + 2).reverse()) push({ who: 'dog', x: STOP_RIGHT, dir: -1, happy: true, carry: p, top: false });
    push({ who: 'dog', x: STOP_RIGHT, dir: -1, happy: true, carry: { x: STOP_RIGHT + 2, y: 0 }, top: false }, 6);
    for (let x = STOP_RIGHT; x <= SCENE.cols + 1; x += 1) push({ who: 'dog', x, dir: 1, carry: { x: x + 2, y: 0 }, top: false });
    push({ who: null, top: false }, 8);
    return frames;
  }

  function drawScene(f) {
    const grid = Array.from({ length: SCENE.rows }, () => Array(SCENE.cols).fill(' '));
    const stamp = (text, x, y) => [...text].forEach((ch, i) => {
      if (ch !== ' ' && x + i >= 0 && x + i < SCENE.cols && y >= 0 && y < SCENE.rows) grid[y][x + i] = ch;
    });
    // The pile: three bricks, then two, then the one that comes and goes.
    stamp(`${BRICK}${BRICK}${BRICK}`, PILE_X - 7, 4);
    stamp(`${BRICK}${BRICK}`, PILE_X - 5, 3);
    if (f.top) stamp(BRICK, PILE_X - 2, 2);
    if (f.who) {
      const a = ACTORS[f.who];
      a.body(f.happy, f.x % 2 === 0).forEach((line, i) => stamp(line, f.x + 1, i + 1));
      stamp(a.tail(f.x), f.dir > 0 ? f.x : f.x + 8, 3); // the tail trails behind
    }
    if (f.carry) stamp(BRICK, f.carry.x, f.carry.y);
    return grid.map((r) => r.join('')).join('\n');
  }

  function asciiScene(host) {
    host.classList.add('hd-scene');
    host.setAttribute('role', 'img');
    host.setAttribute('aria-label', 'Animation: an ASCII cat walks in with a toy brick on its head and adds it to a pile '
      + 'of bricks, then leaves. An ASCII dog walks in from the right, takes the brick off the pile and carries it '
      + 'away. It loops.');
    host.innerHTML = '<pre aria-hidden="true"></pre>';
    const pre = host.firstChild;
    const frames = sceneTimeline();
    // The still frame: the cat has just added its brick.
    const still = frames.findIndex((f) => f.who === 'cat' && f.top);
    let at = 0;
    let timer = null;
    pre.textContent = drawScene(frames[still]);
    whileShown(host,
      () => {
        if (reduceMotion || timer) return;
        timer = setInterval(() => { pre.textContent = drawScene(frames[at]); at = (at + 1) % frames.length; }, SCENE.tick);
      },
      () => { clearInterval(timer); timer = null; },
      () => {});
  }

  // ---------------------------------------------------------------- tic-tac-toe
  // [data-tictactoe]: play X against the deck (O). The deck wins when it can and
  // usually blocks you, but not always, so the room has a fair chance.
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const winner = (b) => LINES.find((l) => b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]);
  function deckMove(b) {
    const open = b.map((v, i) => (v ? null : i)).filter((i) => i !== null);
    const finishing = (who) => open.find((i) => { const t = [...b]; t[i] = who; return winner(t); });
    const win = finishing('O');
    if (win !== undefined) return win;
    const block = finishing('X');
    if (block !== undefined && Math.random() < 0.8) return block;
    if (!b[4]) return 4;
    const corners = [0, 2, 6, 8].filter((i) => !b[i]);
    const pool = corners.length && Math.random() < 0.7 ? corners : open;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function ticTacToe(host) {
    host.classList.add('hd-ttt');
    host.innerHTML = `
      <p class="hd-ttt__status" aria-live="polite"></p>
      <div class="hd-ttt__board" role="grid" aria-label="Tic-tac-toe board">${Array.from({ length: 9 }, (_, i) =>
        `<button type="button" class="hd-ttt__cell" data-cell="${i}"></button>`).join('')}</div>
      <div class="hd-ttt__foot">
        <p class="hd-ttt__score"><span>You <b data-score="X">0</b></span><span>Deck <b data-score="O">0</b></span><span>Draws <b data-score="draw">0</b></span></p>
        <button type="button" class="hd-ttt__again">New game</button>
      </div>`;
    const cells = [...host.querySelectorAll('.hd-ttt__cell')];
    const status = host.querySelector('.hd-ttt__status');
    const score = { X: 0, O: 0, draw: 0 };
    let board, over, busy, game = 0;

    const draw = () => cells.forEach((c, i) => {
      c.textContent = board[i] || '';
      c.disabled = Boolean(board[i]) || over || busy;
      c.setAttribute('aria-label', `Row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}: ${board[i] || 'empty'}`);
    });
    const finish = () => {
      const line = winner(board);
      const full = board.every(Boolean);
      if (!line && !full) return false;
      over = true;
      const result = line ? board[line[0]] : 'draw';
      score[result] += 1;
      host.querySelector(`[data-score="${result}"]`).textContent = score[result];
      line?.forEach((i) => cells[i].classList.add('is-win'));
      status.textContent = result === 'X' ? 'You win! The deck demands a rematch.' : result === 'O' ? 'The deck wins this one.' : "A draw. Nobody's surprised.";
      host.classList.toggle('is-celebrating', result === 'X' && !reduceMotion);
      return true;
    };
    const reset = () => {
      board = Array(9).fill(null); over = false; busy = false; game += 1;
      cells.forEach((c) => c.classList.remove('is-win'));
      host.classList.remove('is-celebrating');
      status.textContent = 'Your move: you are X.';
      draw();
    };
    host.addEventListener('click', (e) => {
      if (e.target.closest('.hd-ttt__again')) { reset(); cells[4].focus({ preventScroll: true }); return; }
      const cell = e.target.closest('.hd-ttt__cell');
      if (!cell || over || busy || board[cell.dataset.cell]) return;
      board[cell.dataset.cell] = 'X';
      if (finish()) { draw(); return; }
      busy = true; status.textContent = 'The deck is thinking…'; draw();
      const g = game;
      setTimeout(() => {
        if (g !== game) return;
        const m = deckMove(board);
        board[m] = 'O';
        busy = false;
        if (!finish()) status.textContent = 'Your move.';
        draw();
        cells[m].classList.add('is-new');
        setTimeout(() => cells[m].classList.remove('is-new'), 500);
      }, reduceMotion ? 150 : 550);
    });
    reset();
  }

  // ---------------------------------------------------------------- walkthrough
  // [data-walkthrough="<page>/"]: opens that page (e.g. Mermaid diagrams) in a layer
  // over the deck. The layer sits inside the deck element, so Present (full screen)
  // stays on. The page posts { type: 'walkthrough-close', finished } to close it;
  // finished moves on to the next slide.
  function openWalkthrough(btn) {
    if (document.querySelector('.hd-layer')) return;
    const frame = btn.closest('.slide-frame');
    const nextSlide = Number(frame?.dataset.index ?? 0) + 2;
    const layer = document.createElement('div');
    layer.className = 'hd-layer';
    const iframe = document.createElement('iframe');
    iframe.title = btn.textContent.trim();
    iframe.src = `${btn.dataset.walkthrough}?return=${nextSlide}`;
    layer.append(iframe);
    (btn.closest('[data-deck]') || document.body).append(layer);
    iframe.addEventListener('load', () => iframe.contentWindow.focus(), { once: true });
    const close = (finished) => {
      removeEventListener('message', onMessage);
      layer.remove();
      if (finished) location.hash = String(nextSlide);
      else btn.focus({ preventScroll: true });
    };
    function onMessage(e) {
      if (e.source === iframe.contentWindow && e.data?.type === 'walkthrough-close') close(Boolean(e.data.finished));
    }
    addEventListener('message', onMessage);
  }
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-walkthrough]');
    if (btn) openWalkthrough(btn);
  });
  // Enter on a walkthrough slide opens it, without having to focus the button.
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.defaultPrevented || e.target.closest?.('button, a, input, textarea')) return;
    const btn = [...document.querySelectorAll('[data-walkthrough]')].find((b) => !b.closest('.slide-frame')?.hidden);
    if (btn) { e.preventDefault(); openWalkthrough(btn); }
  });

  // ---------------------------------------------------------------- mermaid
  // Diagrams on slides. Mermaid is bundled (dist/vendor/), so this works offline.
  const diagrams = [...document.querySelectorAll('.hd-diagram')];
  if (diagrams.length) {
    const tag = document.createElement('script');
    tag.src = new URL('vendor/mermaid.min.js', scriptUrl).href;
    tag.addEventListener('load', async () => {
      const { mermaid } = window;
      // Diagrams take their colours and font from the slide's tokens (tailwind.config.js),
      // so they match light and dark slides alike.
      const themeFor = (box) => {
        const css = getComputedStyle(box);
        const v = (name) => css.getPropertyValue(name).trim();
        return {
          startOnLoad: false,
          theme: 'base',
          securityLevel: 'loose',
          themeVariables: {
            fontFamily: v('--sans'),
            fontSize: '22px',
            primaryColor: v('--paper'),
            primaryTextColor: v('--ink'),
            primaryBorderColor: v('--line'),
            lineColor: v('--ink'),
            textColor: v('--ink'),
            edgeLabelBackground: v('--panel'),
          },
          flowchart: { curve: 'basis', htmlLabels: true, padding: 14, nodeSpacing: 30, rankSpacing: 46, wrappingWidth: 340 },
        };
      };
      await document.fonts.ready;
      // Mermaid draws in a scratch element to measure text. Give it one that's out of the page's flow,
      // so it can't push the deck around while a diagram is drawn.
      const scratch = document.createElement('div');
      scratch.setAttribute('aria-hidden', 'true');
      scratch.style.cssText = 'position:fixed;left:-10000px;top:0;width:1280px;visibility:hidden;pointer-events:none';
      document.body.append(scratch);
      for (const [i, box] of diagrams.entries()) {
        const src = box.querySelector('script[type="text/x-mermaid"]');
        if (!src) continue;
        mermaid.initialize(themeFor(box));
        try {
          const { svg } = await mermaid.render(`hd-diagram-${i + 1}`, src.textContent, scratch);
          box.insertAdjacentHTML('beforeend', svg);
          const el = box.querySelector('svg');
          el.removeAttribute('height');
          el.setAttribute('role', 'img');
          if (box.dataset.label) el.setAttribute('aria-label', box.dataset.label);
        } catch (err) {
          box.insertAdjacentHTML('beforeend', `<p class="hd-diagram-error">Diagram could not be drawn: ${esc(err.message || err)}</p>`);
        }
      }
      scratch.remove();
    });
    document.head.append(tag);
  }

  document.querySelectorAll('[data-terminal]').forEach(terminal);
  document.querySelectorAll('[data-ascii-scene]').forEach(asciiScene);
  document.querySelectorAll('[data-tictactoe]').forEach(ticTacToe);
})();
