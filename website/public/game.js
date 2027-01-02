(() => {
  'use strict';
  const engine = window.WaterSort;
  const { liquidColors } = engine;
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(done => setTimeout(done, calm ? 0 : ms));

  /* ---------- Bottles, drawn with the app's own shapes ---------- */

  const W = 60;
  const H = W * engine.BOTTLE_RATIO;
  const { segmentHeight: SEGMENT, bottomInset: FLOOR } = engine.liquidMetrics(H, engine.TUBE_CAPACITY);
  const BULGE = W * 0.085;
  const HIDDEN = ['#3B3560', '#322C54'];
  let ids = 0;

  /** layers: bottom to top, { color, units }. The first `hidden` are secret. */
  const liquid = (layers, hidden = 0) => {
    let bottom = H - FLOOR;
    let top = null;
    const parts = layers.filter(layer => layer.units > 0.02).map(({ color, units }, i) => {
      const secret = i < hidden;
      const fill = secret ? HIDDEN[i % 2] : liquidColors[color];
      const height = units * SEGMENT;
      const y = bottom - height;
      const mark = secret ? `<text class="q" x="${W / 2}" y="${y + height / 2 + 9}">?</text>` : '';
      const markup = `<rect y="${y}" width="${W}" height="${height + (i ? 0.5 : FLOOR)}" fill="${fill}"/><ellipse cx="${W / 2}" cy="${bottom}" rx="${W / 2}" ry="${BULGE}" fill="${fill}"/>${mark}`;
      bottom = y;
      top = fill;
      return markup;
    });
    if (top) {
      parts.push(`<ellipse cx="${W / 2}" cy="${bottom}" rx="${W / 2 - 2.5}" ry="${BULGE}" style="fill:color-mix(in srgb, ${top} 65%, white)"/>`);
    }
    return parts.join('');
  };

  const bottle = (layers, { shape = 'classic', hidden = 0, done = false } = {}) => {
    const id = `b${ids++}`;
    const wall = engine.bottlePath(shape, W, H, 1.25);
    const lip = W * engine.LIP_WIDTH_RATIO;
    return `<svg class="bottle" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><clipPath id="${id}"><path d="${engine.bottlePath(shape, W, H, 2.5)}"/></clipPath><linearGradient id="${id}g"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".3" stop-color="#fff" stop-opacity=".06"/><stop offset=".65" stop-opacity="0"/><stop offset="1" stop-opacity=".28"/></linearGradient></defs><path class="halo" d="${wall}"/><g clip-path="url(#${id})"><rect class="air" width="${W}" height="${H}"/><g class="liquid">${liquid(layers, hidden)}</g><rect width="${W}" height="${H}" fill="url(#${id}g)"/><rect class="shine" x="${W * 0.17}" y="${H * 0.31}" width="${W * 0.1}" height="${H * 0.36}" rx="3"/></g><path class="wall" d="${wall}"/>${done ? `<path d="${engine.corkPath(W, H)}" fill="#D9782A"/>` : ''}<rect class="lip" x="${(W - lip) / 2}" width="${lip}" height="${H * engine.LIP_RATIO + 1}" rx="4"/></svg>`;
  };
  const whole = tube => tube.map(color => ({ color, units: 1 }));

  /* ---------- Still pictures ---------- */

  for (const holder of document.querySelectorAll('[data-fill]')) {
    const tube = holder.dataset.fill.split(' ').filter(Boolean).map(Number);
    const done = tube.length === 4 && engine.isUniform(tube);
    holder.classList.toggle('done', done);
    holder.innerHTML = bottle(whole(tube), {
      shape: holder.dataset.shape,
      hidden: Number(holder.dataset.hidden || 0),
      done,
    });
  }
  $('grow').innerHTML = engine.DIFFICULTY_BANDS.map(({ fromLevel, colors }) =>
    `<li><span class="stack">${liquidColors.slice(0, colors).map(color => `<i style="background:${color}"></i>`).join('')}</span><b>${colors}</b><small>from level ${fromLevel}</small></li>`,
  ).join('');

  /* ---------- Themes and screenshots ---------- */

  const looks = [...document.querySelectorAll('[data-set]')];
  for (const button of looks) {
    button.addEventListener('click', () => {
      document.documentElement.dataset.look = button.dataset.set;
      looks.forEach(look => look.setAttribute('aria-pressed', String(look === button)));
    });
  }
  for (const button of document.querySelectorAll('[data-scroll]')) {
    button.addEventListener('click', () =>
      $('reel').scrollBy({ left: Number(button.dataset.scroll) * 648, behavior: calm ? 'auto' : 'smooth' }),
    );
  }

  /* ---------- The playable levels, run by the app's own engine ---------- */

  const LEVELS = [1, 2, 3, 4, -1]; // the last one is the first bonus level
  const NAMES = ['red', 'blue', 'yellow', 'green', 'purple', 'orange', 'pink'];
  const PICK = 'Tap a bottle to pick it up';
  const board = $('board');
  let step = 0;
  let level;
  let session;
  let picked = -1;
  let busy = false;
  let hint = null;
  // Rest of the last solution, so hints follow one plan instead of going in circles.
  let plan = { board: null, moves: [] };
  let extraUsed = false;
  let layout;

  const say = text => { $('say').textContent = text; };
  const hiddenIn = () =>
    level.config.mystery ? engine.hiddenCounts(session) : session.board.tubes.map(() => 0);

  const draw = () => {
    const { tubes, capacity } = session.board;
    const hidden = hiddenIn();
    layout = engine.computeBoardLayout(tubes.length, board.clientWidth, board.clientHeight);
    const drop = (board.clientHeight - layout.height) / 2;
    while (board.children.length > tubes.length) board.lastChild.remove();
    tubes.forEach((tube, index) => {
      let button = board.children[index];
      if (!button) {
        button = document.createElement('button');
        button.type = 'button';
        button.addEventListener('click', () => tap(index));
        board.append(button);
      }
      const done = engine.isTubeComplete(tube, capacity) && hidden[index] === 0;
      const { x, y } = layout.frames[index];
      button.className = 'tube';
      button.style.cssText = `left:${x}px;top:${y + drop}px;width:${layout.tubeWidth}px;height:${layout.tubeHeight}px`;
      button.classList.toggle('up', index === picked);
      button.classList.toggle('done', done);
      button.classList.toggle('hint', Boolean(hint) && (hint.from === index || hint.to === index));
      const colors = tube.map((color, i) => (i < hidden[index] ? 'hidden' : NAMES[color])).reverse();
      button.setAttribute('aria-label', `Bottle ${index + 1}: ${colors.join(', ') || 'empty'}`);
      button.setAttribute('aria-pressed', String(index === picked));
      button.innerHTML = bottle(whole(tube), { shape: engine.bottleForLevel(level.id), hidden: hidden[index], done });
    });
    const moves = engine.moveCount(session);
    $('count').textContent = `${moves} ${moves === 1 ? 'move' : 'moves'}`;
    $('undo').disabled = moves === 0;
    $('extra').disabled = extraUsed;
  };

  const open = index => {
    step = index;
    level = engine.generateLevel(LEVELS[index]);
    session = engine.createSession(level.board, Infinity);
    picked = -1;
    hint = null;
    extraUsed = false;
    const bonus = engine.isBonusLevel(level.id);
    $('level').textContent = bonus ? 'Bonus' : `Level ${level.id}`;
    $('level').classList.toggle('bonus', bonus);
    $('won').classList.remove('on');
    $('won').inert = true;
    say(bonus ? 'Bonus! The colours below are hidden' : PICK);
    draw();
  };

  const finish = () => {
    const moves = engine.moveCount(session);
    const stars = engine.starsFor(moves, level.parMoves);
    document.querySelectorAll('#won .stars svg').forEach((star, index) =>
      star.classList.toggle('lit', index < stars));
    $('wontitle').textContent = engine.isBonusLevel(level.id) ? 'Bonus complete' : 'Level complete';
    $('score').textContent = `${moves} moves, ${stars} ${stars === 1 ? 'star' : 'stars'}`;
    const isLast = step === LEVELS.length - 1;
    $('next').textContent = LEVELS[step + 1] < 0 ? 'Try a bonus level' : 'Next level';
    $('next').hidden = isLast;
    $('more').hidden = !isLast;
    $('won').inert = false;
    $('won').classList.add('on');
    (isLast ? $('more') : $('next')).focus({ preventScroll: true });
  };

  /** Calls frame(0..1) until done. */
  const animate = (ms, frame) => new Promise(done => {
    if (calm || document.hidden) {
      frame(1);
      done();
      return;
    }
    const start = performance.now();
    const tick = now => {
      const t = Math.min(1, Math.max(0, (now - start) / ms));
      frame(t);
      if (t < 1) requestAnimationFrame(tick);
      else done();
    };
    requestAnimationFrame(tick);
  });

  const animatePour = async (from, to, { amount, color }) => {
    const { tubes } = session.board;
    const hidden = hiddenIn();
    const source = board.children[from];
    const target = board.children[to];
    const { tubeWidth, tubeHeight, frames } = layout;
    const pose = engine.computePourPose(frames[from], frames[to], tubeWidth, tubeHeight, board.clientWidth);
    source.classList.add('pouring');
    source.style.transform = `translate(${pose.dx}px, ${pose.dy}px) rotate(${pose.angle}deg)`;
    await wait(330);

    const fill = tubes[to].length;
    const scale = tubeHeight / H;
    const mouth = target.offsetTop - tubeHeight * 0.14;
    const stream = document.createElement('div');
    stream.className = 'stream';
    stream.style.cssText = `background:${liquidColors[color]};left:${target.offsetLeft + tubeWidth / 2}px;top:${mouth}px`;
    board.append(stream);
    const rest = whole(tubes[from].slice(0, -amount));
    const sourceLiquid = source.querySelector('.liquid');
    const targetLiquid = target.querySelector('.liquid');
    await animate(260 + amount * 90, t => {
      sourceLiquid.innerHTML = liquid([...rest, { color, units: amount * (1 - t) }], hidden[from]);
      targetLiquid.innerHTML = liquid([...whole(tubes[to]), { color, units: amount * t }], hidden[to]);
      const surface = target.offsetTop + (H - FLOOR - (fill + amount * t) * SEGMENT) * scale;
      stream.style.height = `${surface - mouth}px`;
    });
    stream.remove();
    source.style.transform = '';
    await wait(260);
  };

  const tap = async index => {
    if (busy) return;
    const { board: now } = session;
    if (picked < 0) {
      if (!now.tubes[index].length) {
        say('That bottle is empty. Pick one with water');
      } else if (engine.isTubeComplete(now.tubes[index], now.capacity)) {
        say('That colour is finished');
      } else {
        picked = index;
        say('Now tap the bottle to pour into');
      }
      draw();
      return;
    }
    if (picked === index) {
      picked = -1;
      say(PICK);
      draw();
      return;
    }
    const from = picked;
    const check = engine.checkPour(now, from, index);
    if (!check.ok) {
      picked = -1;
      draw();
      board.children[index].classList.add('no');
      say(check.reason === 'target-full' ? 'That bottle is full' : 'The colours must match');
      return;
    }
    busy = true;
    await animatePour(from, index, check);
    const [planned] = plan.moves;
    const followed = plan.board === now && planned?.from === from && planned.to === index;
    session = engine.playMove(session, from, index);
    if (followed) plan = { board: session.board, moves: plan.moves.slice(1) };
    picked = -1;
    hint = null;
    busy = false;
    draw();
    if (engine.isSessionWon(session)) {
      finish();
    } else {
      say(engine.isStuck(session.board) ? 'No moves left. Undo, restart or add a tube' : PICK);
    }
  };

  const tool = (id, action) =>
    $(id).addEventListener('click', () => {
      if (busy) return;
      picked = -1;
      hint = null;
      action();
      draw();
    });
  tool('undo', () => { session = engine.undo(session); say('Last move taken back'); });
  tool('restart', () => { session = engine.restart(session); say('Back to the start'); });
  tool('hint', () => {
    if (plan.board !== session.board) {
      plan = { board: session.board, moves: engine.solve(session.board, 15000).moves ?? [] };
    }
    hint = plan.moves[0] ?? null;
    say(hint ? `Pour bottle ${hint.from + 1} into bottle ${hint.to + 1}` : 'No way forward from here. Try Undo');
  });
  tool('extra', () => {
    session = {
      ...session,
      board: engine.addEmptyTube(session.board),
      initial: engine.addEmptyTube(session.initial),
    };
    extraUsed = true;
    say('Extra bottle added');
  });
  $('next').addEventListener('click', () => {
    open(step + 1);
    board.firstChild.focus({ preventScroll: true });
  });
  let width = 0;
  new ResizeObserver(() => {
    if (board.clientWidth !== width && !busy) {
      width = board.clientWidth;
      draw();
    }
  }).observe(board);
  open(0);
})();
