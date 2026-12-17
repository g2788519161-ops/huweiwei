(() => {
  'use strict';

  const films = [
    { name: '防火检查员', time: '00:31', focus: '75%', color: '#dcff42',
      question: '打开背包，看看哪些东西要留在山外？' },
    { name: '防火宣传员', time: '00:34', focus: '85%', color: '#ffd155',
      question: '在山路上遇到虎威威，听听它的防火提醒。' },
    { name: '巡山护林员', time: '00:28', focus: '18%', color: '#a4eac4',
      question: '顺着虎威威的目光，找找林间升起的烟。' },
    { name: '森林消防员', time: '00:35', focus: '83%', color: '#ff994f',
      question: '戴上头盔和护目镜，跟随虎威威走近消防一线。' },
  ];
  const dialog = document.createElement('dialog');
  dialog.id = 'filmClub';
  dialog.setAttribute('aria-labelledby', 'filmHeading');
  document.body.append(dialog);

  const find = selector => dialog.querySelector(selector);
  const icon = path => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
  const prev = icon('M20 12H4m7-7-7 7 7 7');
  const next = icon('M4 12h16m-7-7 7 7-7 7');
  const play = icon('M6 4v16l13-8z');
  const number = index => String(index + 1).padStart(2, '0');
  let current = 0;
  let opener;
  let video;
  let rack;
  let covers;
  let tracks;
  let drag;
  let lockClickUntil = 0;
  let lastScroll = 0;
  let wheelDelta = 0;

  function cover(film, index) {
    return `
      <button class="fc-cover" data-cover="${index}" type="button"
        style="--fc-ink:${film.color}" aria-label="选择${film.name}">
        <span class="fc-disc" aria-hidden="true"></span>
        <span class="fc-case" aria-hidden="true">
          <img draggable="false" decoding="async" style="object-position:${film.focus} center"
            src="assets/film${index}.webp" alt="">
          <span class="fc-code">HWW • ${number(index)}</span>
          <span class="fc-title">${film.name}</span>
          <span class="fc-edge"></span>
        </span>
      </button>`;
  }

  function track(film, index) {
    return `
      <button type="button" class="fc-track" data-track="${index}" aria-label="第${index + 1}集 ${film.name}">
        <span class="fc-num" aria-hidden="true">${number(index)}</span>
        <span>${film.name}</span>
        <span class="fc-duration">${film.time}</span>
      </button>`;
  }

  // Build only on first visit so the gallery never requests covers on the home page.
  function build() {
    dialog.innerHTML = `
      <div class="fc-shell">
        <div class="fc-bar">
          <img class="fc-paw" src="assets/paw.svg" alt="">
          <h2 id="filmHeading">短片剧场</h2>
          <span class="fc-subtitle" aria-hidden="true">FOREST CINEMA</span>
          <button type="button" class="fc-return" data-fc="return">${prev}返回选片</button>
          <button type="button" class="fc-circle fc-close" data-fc="close" aria-label="关闭短片剧场">
            ${icon('M6 6l12 12M18 6 6 18')}
          </button>
        </div>
        <div class="fc-stage" role="group" aria-label="左右滑动选片，点击中间的影碟播放">
          <div class="fc-rack">${films.map(cover).join('')}</div>
        </div>
        <div class="fc-about">
          <p class="fc-description" aria-live="polite" aria-atomic="true"></p>
          <div class="fc-buttons">
            <button type="button" class="fc-circle" data-fc="prev" aria-label="上一集">${prev}</button>
            <button type="button" class="fc-play" data-fc="play">${play}播放短片<span></span></button>
            <button type="button" class="fc-circle" data-fc="next" aria-label="下一集">${next}</button>
          </div>
        </div>
        <div class="fc-theater">
          <div class="fc-projection"></div>
          <div class="fc-caption">
            <h3 aria-live="polite"></h3>
            <button type="button" data-fc="replay">重播</button>
            <button type="button" data-fc="next">播放下一集${next}</button>
          </div>
        </div>
        <div role="group" aria-label="森林防火短片选集" class="fc-index">
          ${films.map(track).join('')}
        </div>
      </div>`;
    rack = find('.fc-rack');
    covers = [...dialog.querySelectorAll('.fc-cover')];
    tracks = [...dialog.querySelectorAll('.fc-track')];
    bindDrag(find('.fc-stage'));
  }

  function select(index) {
    current = (index + films.length) % films.length;
    const film = films[current];
    dialog.style.setProperty('--fc-accent', film.color);
    covers.forEach((button, i) => {
      const delta = (i - current + films.length) % films.length;
      const active = i === current;
      button.dataset.slot = ['center', 'next', 'back', 'prev'][delta];
      button.tabIndex = active ? 0 : -1;
      button.inert = delta === 2;
      button.setAttribute('aria-label', (active ? '播放' : '选择') + films[i].name);
      tracks[i].setAttribute('aria-pressed', String(active));
    });
    find('.fc-description').textContent = film.question;
    find('.fc-play span').textContent = film.time;
    find('.fc-caption h3').textContent = film.name;
  }

  function release() {
    if (!video) return;
    const old = video;
    video = null;
    old.pause();
    old.removeAttribute('src');
    old.load();
    find('.fc-projection').replaceChildren();
  }

  function playFilm() {
    release();
    dialog.classList.add('fc-playing');
    const film = films[current];
    const player = document.createElement('video');
    player.controls = true;
    player.playsInline = true;
    player.poster = `assets/film${current}.webp`;
    player.setAttribute('aria-label', film.name);
    player.setAttribute('webkit-playsinline', '');
    player.setAttribute('x5-playsinline', '');
    player.addEventListener('ended', () => {
      if (video === player) find('.fc-caption [data-fc="next"]').focus({ preventScroll: true });
    });
    player.addEventListener('error', () => {
      if (video !== player) return;
      find('.fc-projection').innerHTML = `
        <div class="fc-error" role="status">短片暂时无法播放
          <button type="button" data-fc="play">重新加载</button>
          <a href="assets/film${current}.mp4" target="_blank" rel="noopener">单独打开影片</a>
        </div>`;
    });
    video = player;
    find('.fc-projection').replaceChildren(player);
    player.src = `assets/film${current}.mp4`;
    player.focus({ preventScroll: true });
    // Native controls remain available if a browser requires another tap for sound.
    player.play().catch(() => {});
  }

  function browse() {
    release();
    dialog.classList.remove('fc-playing');
    find('.fc-play').focus({ preventScroll: true });
  }

  function choose(index) {
    select(index);
    if (video) playFilm();
  }

  dialog.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-cover')) {
      if (event.detail && performance.now() < lockClickUntil) return;
      const index = Number(button.dataset.cover);
      if (index === current) playFilm();
      else choose(index);
      return;
    }
    if (button.hasAttribute('data-track')) {
      choose(Number(button.dataset.track));
      return;
    }
    switch (button.dataset.fc) {
      case 'prev': choose(current - 1); break;
      case 'next': choose(current + 1); break;
      case 'play': playFilm(); break;
      case 'replay':
        if (!video || video.error) playFilm();
        else {
          video.currentTime = 0;
          video.play().catch(() => {});
        }
        break;
      case 'return': browse(); break;
      case 'close': dialog.close(); break;
    }
  });

  dialog.addEventListener('keydown', event => {
    event.stopPropagation();
    if (event.target === video || event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      choose(current + (event.key === 'ArrowLeft' ? -1 : 1));
      if (!video) tracks[current].focus({ preventScroll: true });
    }
  });

  function finishDrag(event) {
    if (!drag || drag.pointer !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (drag.moved) {
      lockClickUntil = performance.now() + 260;
      if (event.type === 'pointerup' && Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy)) {
        select(current + (dx < 0 ? 1 : -1));
      }
    }
    rack.classList.remove('fc-dragging');
    rack.style.removeProperty('--fc-drag');
    drag = null;
  }

  function bindDrag(stage) {
    stage.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = { pointer: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
      lockClickUntil = 0;
    });
    stage.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.pointer) return;
      const dx = event.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) < 7) return;
      if (!drag.moved) {
        drag.moved = true;
        stage.setPointerCapture(event.pointerId);
        rack.classList.add('fc-dragging');
      }
      rack.style.setProperty('--fc-drag', Math.max(-100, Math.min(100, dx * 0.6)) + 'px');
    });
    stage.addEventListener('pointerup', finishDrag);
    stage.addEventListener('pointercancel', finishDrag);
    // Touch starts with implicit capture on the cover. Ownership moves to the
    // stage when the drag begins, so ignore loss on the original child.
    stage.addEventListener('lostpointercapture', event => {
      if (event.target === stage) finishDrag(event);
    });
    stage.addEventListener('pointerleave', event => {
      if (drag && !drag.moved) finishDrag(event);
    });
    stage.addEventListener('wheel', event => {
      if (event.ctrlKey || event.metaKey || dialog.scrollHeight > dialog.clientHeight) return;
      event.preventDefault();
      const now = performance.now();
      if (now - lastScroll < 350) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      wheelDelta += event.deltaMode ? delta * 20 : delta;
      if (Math.abs(wheelDelta) < 42) return;
      select(current + Math.sign(wheelDelta));
      lastScroll = now;
      wheelDelta = 0;
    }, { passive: false });
  }

  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    release();
    dialog.classList.remove('fc-playing');
    rack.classList.remove('fc-dragging');
    rack.style.removeProperty('--fc-drag');
    drag = null;
    opener?.focus({ preventScroll: true });
  });

  function open(index = 0) {
    if (!rack) build();
    if (!dialog.open) opener = document.activeElement;
    select(Number.isInteger(index) && index >= 0 && index < films.length ? index : 0);
    wheelDelta = 0;
    if (!dialog.open) dialog.showModal();
    browse();
  }
  window.HWWCinema = { open };
})();
