(() => {
  'use strict';

  const chapters = [
    ['序', '封面与目录', 1], ['A', '形象档案', 3], ['B', '识别标记', 11],
    ['C', '视觉语言', 17], ['D', '表情与影像', 25], ['E', '公益传播', 28],
    ['F', '应用设计', 34], ['G', '使用指南', 46]
  ];
  const names = [
    '封面', '手册导览', '守护者的约定', '识别特征', '常态三视图', '火情三视图',
    '战训服三视图', '比例与留白', '动作谱系', '形象使用', '掌心松树', '中文标准字',
    '组合标记', '保护空间与最小尺寸', '色彩版本', '标记使用禁例', '版面色彩',
    '常态色谱', '火情色谱', '字体层级', '三道虎纹', '连续纹样', '公共图标',
    '版式网格', '静态表情', '动态表情', '角色短片', '入山检查', '林间巡护',
    '营地宣传', '森林消防', '浮岛海报', '海报联展', '入山提示牌', '步道导视',
    '办公文具', '工作证件', '巡护手记', '自然教育', '活动包装', '帆布袋',
    '志愿者服装', '移动端传播', '社交媒体', '视频包装', '应用索引', '制作与核验', '封底'
  ];
  // Printed folios survive the addition of 43A between 43 and 44.
  const pageCode = n => String(n).toUpperCase().padStart(2, '0');
  const pages = names.map((name, index) => ({name, code: pageCode(index + 1)}));
  pages.splice(43, 0, {name: '森林巡护交互网站', code: '43A'});
  const labels = pages.map(page => page.code);
  const common = [
    ['虎纹棕', '#713C13'], ['暖奶白', '#FFF4E5'], ['晴空蓝', '#117DB8'],
    ['森林绿', '#388653'], ['银灰', '#BFC1C0']
  ];
  const palettes = {
    17: [['松林深绿', '#073E34'], ['米白', '#FFF9E9'], ['消防橙', '#FF7815'],
         ['虎毛金黄', '#FFC52C'], ['荧光黄绿', '#D8F638']],
    18: [['消防橙', '#FF7815'], ['虎毛金黄', '#FFC52C'], ['荧光黄绿', '#D8F638'],
         ...common, ['炭黑', '#292929'], ['警示红', '#E84538']],
    19: [['战训橙红', '#E34E29'], ['装备炭黑', '#292929'], ['虎毛金黄', '#FFC52C'],
         ['荧光黄绿', '#E4F343'], ...common, ['装备亮橙红', '#F84D2A'], ['徽章金', '#E8B74F']]
  };
  const shapes = {
    prev: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7',
    close: 'M5 5l14 14M19 5L5 19',
    zoom: 'M18 18l4 4M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15M7 10.5h7M10.5 7v7',
    fit: 'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    arrow: 'M5 19L19 5M6 5h13v13'
  };
  const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + shapes[name] + '"/></svg>';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const reader = document.createElement('dialog');
  reader.id = 'viReader';
  reader.setAttribute('aria-labelledby', 'viTitle');
  reader.innerHTML = `
    <div class="vi-header">
      <strong id="viTitle">虎威威 <span>VI 手册</span></strong>
      <div class="vi-header-actions">
        <button type="button" aria-label="查看全册" aria-expanded="false" class="vi-grid-toggle">${icon('grid')}<span>全册</span></button>
        <button type="button" class="vi-zoom" aria-label="放大页面"></button>
        <button type="button" class="vi-close" aria-label="关闭手册" autofocus>${icon('close')}</button>
      </div>
    </div>
    <div class="vi-sections" role="group" aria-label="手册章节"></div>
    <div class="vi-body">
      <div class="vi-viewport">
        <div class="vi-sheet"><div class="vi-art"></div></div>
        <button type="button" class="vi-reload" hidden>重新加载此页</button>
      </div>
      <div class="vi-tools"></div>
      <div class="vi-footer">
        <button type="button" class="vi-prev" aria-label="上一页">${icon('prev')}</button>
        <div class="vi-position" aria-live="polite" aria-atomic="true"></div>
        <button type="button" class="vi-next" aria-label="下一页">${icon('next')}</button>
      </div>
    </div>
    <div class="vi-strip" role="group" aria-label="翻到指定页"></div>
    <div class="vi-toast" role="status"></div>`;
  document.body.append(reader);
  const find = name => reader.querySelector('.vi-' + name);
  const viewport = find('viewport'), sheet = find('sheet'), art = find('art');
  const strip = find('strip'), sections = find('sections'), tools = find('tools');
  const gridToggle = find('grid-toggle'), zoomButton = find('zoom');
  let current = 0;
  let zoom = 1;
  let center = [.5, .5];
  let restoreFocus, toastTimer, lastTap, lastDrag = 0;
  const checks = new Set();
  const touches = new Map();
  let gesture;

  function button(parent, label, action, className = '') {
    const control = document.createElement('button');
    control.type = 'button';
    control.className = className;
    control.textContent = label;
    control.onclick = action;
    parent.append(control);
    return control;
  }

  function announce(message) {
    clearTimeout(toastTimer);
    find('toast').textContent = message;
    toastTimer = setTimeout(() => { find('toast').textContent = ''; }, 2300);
  }

  function openFeature(feature, n = 0) {
    if (!window.openHWW) return;
    reader.close();
    window.openHWW(feature, n);
  }

  function positionSheet() {
    if (!reader.open) return;
    const width = viewport.clientWidth, height = viewport.clientHeight;
    const w = Math.min(width, height * 1.6) * zoom;
    const h = w / 1.6;
    if (!w) return;
    const shift = (fraction, page, space) => {
      const limit = Math.max(0, (page - space) / 2);
      return Math.max(-limit, Math.min(limit, (.5 - fraction) * page));
    };
    const x = shift(center[0], w, width), y = shift(center[1], h, height);
    center = [.5 - x / w, .5 - y / h];
    sheet.style.width = w + 'px';
    sheet.style.height = h + 'px';
    sheet.style.transform = `translate3d(${(width-w)/2+x}px,${(height-h)/2+y}px,0)`;
    reader.classList.toggle('vi-magnified', zoom > 1);
  }

  function magnify(factor = 1, x = .5, y = .5) {
    zoom = factor;
    center = [x, y];
    const label = zoom > 1 ? '还原页面' : '放大页面';
    zoomButton.setAttribute('aria-label', label);
    zoomButton.title = label;
    zoomButton.innerHTML = icon(zoom > 1 ? 'fit' : 'zoom');
    positionSheet();
  }

  function zoomAt(x, y) {
    const bounds = sheet.getBoundingClientRect();
    if (zoom > 1) return magnify();
    magnify(2.6, (x - bounds.left) / bounds.width, (y - bounds.top) / bounds.height);
  }

  function revealSelection() {
    const selected = strip.children[current];
    const chapter = sections.querySelector('[aria-current]');
    const behavior = reduced.matches ? 'instant' : 'smooth';
    if (reader.classList.contains('vi-overview')) {
      strip.scrollTo({top: selected.offsetTop - (strip.clientHeight - selected.offsetHeight) / 2});
    } else {
      strip.scrollTo({left: selected.offsetLeft - (strip.clientWidth - selected.offsetWidth) / 2, behavior});
    }
    sections.scrollTo({left: chapter.offsetLeft - (sections.clientWidth - chapter.offsetWidth) / 2, behavior});
  }

  function overview(visible) {
    reader.classList.toggle('vi-overview', visible);
    gridToggle.setAttribute('aria-expanded', visible);
    gridToggle.setAttribute('aria-label', visible ? '收起全册' : '查看全册');
    gridToggle.querySelector('span').textContent = visible ? '收起' : '全册';
    zoomButton.hidden = visible;
    if (visible) magnify();
    positionSheet();
    revealSelection();
  }

  function jump(code) {
    const index = labels.indexOf(pageCode(code));
    if (index >= 0) showPage(index);
  }

  function fillIndex() {
    for (const [letter, name, first] of chapters) {
      const item = button(sections, '', () => jump(first));
      item.innerHTML = `<b>${letter}</b>${name}`;
    }
    pages.forEach(({name, code}, index) => {
      const item = button(strip, '', () => showPage(index));
      const x = (index % 7) / 6 * 100;
      const y = Math.floor(index / 7) / 6 * 100;
      item.title = code + ' ' + name;
      item.setAttribute('aria-label', item.title);
      item.innerHTML = `<i style="background-position:${x}% ${y}%"></i><span>${code}<em>${name}</em></span>`;
    });
  }

  function switchTo(container, index, attribute) {
    container.querySelector('[aria-current]')?.removeAttribute('aria-current');
    container.children[index].setAttribute('aria-current', attribute);
  }

  function showPage(index) {
    if (index < 0 || index >= pages.length) return;
    const sign = index < current ? -1 : 1;
    current = index;
    const {code, name} = pages[current];
    const chapter = chapters.filter(entry => entry[2] <= parseInt(code, 10)).length - 1;
    switchTo(sections, chapter, 'location');
    switchTo(strip, current, 'page');
    find('position').innerHTML = `<span>${code}</span> ${name}`;
    find('prev').disabled = current === 0;
    find('next').disabled = current === pages.length - 1;
    find('toast').textContent = '';
    find('reload').hidden = true;
    tools.replaceChildren();
    art.replaceChildren();
    lastTap = null;
    magnify();
    overview(false);
    const picture = new Image();
    picture.draggable = false;
    picture.alt = '虎威威视觉识别手册 · ' + name;
    picture.decoding = 'async';
    picture.src = `assets/vi/${code}.webp`;
    art.append(picture);
    art.dataset.folio = code;
    art.style.backgroundPosition = strip.children[index].firstChild.style.backgroundPosition;
    art.setAttribute('aria-busy', 'true');
    if (!reduced.matches) {
      art.animate([{opacity: .25, transform: `perspective(1600px) translateX(${sign * 4}%) rotateY(${sign * 7}deg)`},
                   {opacity: 1, transform: 'none'}], {duration: 300, easing: 'ease-out'});
    }
    pageFeatures(code);
    picture.decode().then(() => {
      if (art.firstChild !== picture) return;
      art.setAttribute('aria-busy', 'false');
      picture.className = 'vi-loaded';
      addMotion(code);
    }).catch(() => {
      if (art.firstChild !== picture) return;
      art.setAttribute('aria-busy', 'false');
      find('reload').hidden = false;
    });
  }

  // Coordinates use the 1600 × 1000 design grid printed in the manual.
  function hotspot(label, x, y, w, h, action, type = '') {
    const node = button(art, '', action, 'vi-region ' + type);
    Object.assign(node.style, {
      left: x / 16 + '%', top: y / 10 + '%', width: w / 16 + '%', height: h / 10 + '%'
    });
    node.title = label;
    node.setAttribute('aria-label', label);
    return node;
  }

  function inspect(label, x, y, w, h, factor = 2.5) {
    const focus = () => {
      magnify(factor, (x + w / 2) / 1600, (y + h / 2) / 1000);
      announce(label);
    };
    const region = hotspot(label, x, y, w, h, focus, 'vi-detail');
    const fragment = document.createElement('i');
    fragment.style.backgroundImage = `url("assets/vi/${pages[current].code}.webp")`;
    fragment.style.backgroundSize = `${160000 / w}% ${100000 / h}%`;
    fragment.style.backgroundPosition = `${100 * x / (1600 - w)}% ${100 * y / (1000 - h)}%`;
    region.append(fragment);
    return focus;
  }

  async function copyColour(name, hex) {
    try {
      await navigator.clipboard.writeText(hex);
      announce('已复制 ' + name + ' ' + hex);
    } catch {
      announce(name + ' ' + hex);
    }
  }

  function palette(n) {
    const hint = document.createElement('span');
    hint.textContent = '点选色块复制色号';
    tools.append(hint);
    let x = 78;
    palettes[n].forEach(([name, hex], i) => {
      const cols = n === 19 ? 6 : 5;
      if (n !== 17 && i === cols) x = 78;
      const width = n === 17 ? [410, 325, 246, 237, 227][i] : 1452 / (i < cols ? cols : 5);
      const title = name + ' ' + hex;
      const copy = () => copyColour(name, hex);
      const region = hotspot(title, x, n === 17 ? 222 : i < cols ? 406 : 618,
        n === 17 ? width : width - 7, n === 17 ? 368 : 204, copy);
      const chip = button(tools, '', copy, 'vi-chip');
      chip.title = title;
      chip.setAttribute('aria-label', '复制' + title);
      chip.style.setProperty('--chip', hex);
      for (const element of [chip, region]) {
        element.onpointerenter = () => { hint.textContent = title; };
        element.onpointerleave = () => { hint.textContent = '点选色块复制色号'; };
      }
      x += width;
    });
  }

  function addMotion(code) {
    const locations = {
      '28': [72, 42, 'leaves'], '29': [65, 33, 'beacon'],
      '30': [53, 69, 'lamp'], '31': [60, 80, 'embers']
    };
    if (!locations[code] || reduced.matches) return;
    const [x, y, effect] = locations[code];
    const glow = document.createElement('div');
    glow.className = 'vi-effect vi-' + effect;
    glow.style.left = x + '%';
    glow.style.top = y + '%';
    if (effect === 'leaves' || effect === 'embers') {
      for (let i = 0; i < 12; i++) {
        const fleck = document.createElement('i');
        fleck.style.left = ((i * 37) % 95) + '%';
        fleck.style.animationDelay = -i * .45 + 's';
        fleck.style.animationDuration = 4 + i % 4 + 's';
        glow.append(fleck);
      }
    }
    art.append(glow);
    const motion = button(tools, '暂停动效', () => {
      glow.hidden = !glow.hidden;
      motion.textContent = glow.hidden ? '开启动效' : '暂停动效';
    });
  }

  function pageFeatures(code) {
    const n = Number(code);
    function hint(text) {
      const note = document.createElement('span');
      note.textContent = text;
      tools.append(note);
    }
    function link(label, feature, num) {
      const control = button(tools, label, () => openFeature(feature, num), 'vi-link');
      control.insertAdjacentHTML('beforeend', icon('arrow'));
    }

    if (n === 1) {
      button(tools, '翻开手册', () => jump(2), 'vi-link');
      button(tools, '查看全部 49 页', () => overview(true));
    } else if (n === 2) {
      chapters.slice(1).forEach(([, title, first], i) => {
        hotspot(title, 648, 176 + i * 106, 868, 105, () => jump(first));
      });
      hotspot('森林巡护交互网站', 1247, 129, 275, 33, () => jump('43A'));
      hint('点击目录中的章节跳转');
      button(tools, '交互网站 · 43A', () => jump('43A'));
    } else if (n === 3) {
      link('走进巡护', 'home');
    } else if (n === 4) {
      ['橙帽与帽徽', '虎纹与蓝眼睛', '胸前反光带', '环纹长尾'].forEach((label, i) => {
        inspect(label, 918, 260 + i * 165, 600, 164);
      });
      hint('点选特征查看细节');
      link('试试换装', 'wardrobe');
    } else if (n >= 5 && n <= 7) {
      ['正面', '侧面', '背面'].forEach((label, i) => {
        const focus = inspect(label, 192 + 406 * i, 225, 405, 651, 2);
        button(tools, label, focus);
      });
      link('角色换装', 'wardrobe', n - 5);
    } else if (n === 9) {
      const xs = [161, 365, 557, 744, 971, 1193, 1412];
      ['挥手', '敬礼', '点赞', '转身', '奔跑', '望远镜观察', '操控无人机']
        .forEach((label, i) => inspect(label, xs[i] - 94, 343, 188, 421, 3));
      hint('点选动作查看细节');
      link('角色换装', 'wardrobe');
    } else if (n === 11 || n === 12) {
      button(tools, '查看组合方式', () => jump(13));
      button(tools, '查看深浅底', () => jump(15));
    } else if (n === 13 || n === 14 || n === 15 || n === 16) {
      if (n === 13) {
        inspect('横式组合', 76, 224, 864, 527, 1.8);
        inspect('竖式组合', 956, 224, 567, 527, 1.9);
      }
      if (n === 15) {
        ['浅底标准', '深底反白', '单色印刷', '单色反白'].forEach((name, i) =>
          inspect(name, 78 + i % 2 * 728, 220 + Math.floor(i / 2) * 344, 715, 331, 2));
      }
      [13,14,15,16].forEach((first, i) => {
        const option = button(tools, ['组合', '留白', '配色', '禁例'][i], () => jump(first));
        option.setAttribute('aria-pressed', n === first);
      });
    } else if (palettes[n]) {
      palette(n);
    } else if (n === 22) {
      ['疾行虎纹', '林间足迹', '巡护工具'].forEach((name, i) => {
        button(tools, name, inspect(name, 78 + 489 * i, 222, 465, 515, 2.15));
      });
    } else if (n === 25 || n === 26) {
      const stills = '点赞 真棒 加油 谢谢 收到 干饭 晚安 平安归来 守护森林 巡山中 防火有我 使命必达 注意防火 禁止野外用火 发现火情 及时报告'.split(' ');
      const animated = '你好 早上好 收到 感谢 加油 晚安 哈哈哈 哼 沉浸式干饭 真香 守护森林 巡逻中 防火科普 禁止吸烟 禁止易燃物 火源不进山 发现火情 坚守一线'.split(' ');
      const faces = ['你好', '哈哈哈', '收到', '加油', '感谢', '哼', '早上好', '晚安'];
      (n === 25 ? stills : animated).forEach((name, i) => {
        if (n === 25) return inspect(name, 76 + i % 8 * 182, 256 + Math.floor(i / 8) * 331, 167, 223, 3.5);
        const x = 310 + i % 6 * 203, y = 216 + Math.floor(i / 6) * 228;
        const face = faces.indexOf(name);
        if (face < 0) inspect(name, x, y, 175, 175, 3.5);
        else hotspot('播放' + name, x, y, 175, 175, () => openFeature('theatre', face), 'vi-play');
      });
      hint(n === 25 ? '轻点表情放大' : '带播放标记的表情可点播');
      link('表情剧场', 'theatre');
    } else if (n === 27) {
      ['防火检查员', '防火宣传员', '巡山护林员', '森林消防员'].forEach((name, i) => {
        hotspot('播放' + name, 78 + i % 2 * 730, 212 + Math.floor(i / 2) * 353, 711, 335,
          () => openFeature('cinema', i), 'vi-play');
      });
      hint('轻点画面播放对应短片');
      link('短片剧场', 'cinema');
    } else if (n >= 28 && n <= 31) {
      link('观看主题短片', 'cinema', [0,2,1,3][n-28]);
    } else if (n === 32) {
      ['巡山汇报', '无人机巡护', '防火宣传', '森林消防'].forEach((name, i) => {
        const region = inspect(name, 75 + i * 367, 264, 350, 466);
        art.lastChild.onclick = () => openFeature('gallery', i);
      });
      hint('点击海报进入画廊');
      link('浮岛画廊', 'gallery');
    } else if (n === 33 || n === 37) {
      const captions = n === 33 ? ['火种不进山', '一起去巡山', '守护这片绿'] : ['巡护员', '宣传员', '志愿者'];
      captions.forEach((name, i) => {
        const x = n === 33 ? 193 + i * 433 : 105 + i * 486;
        const focus = inspect(name, x, n === 33 ? 163 : 320, n === 33 ? 360 : 407, 567, 2.2);
        button(tools, name, focus);
      });
    } else if (n === 39) {
      function stamp() {
        const active = art.classList.toggle('vi-stamped');
        stampButton.textContent = active ? '重新盖章' : '盖上第三枚章';
        if (active) announce('无火露营 · 已盖章');
      }
      hotspot('无火露营盖章', 1247, 454, 150, 150, stamp, 'vi-stamp');
      const stampButton = button(tools, '盖上第三枚章', stamp, 'vi-link');
      link('参加巡护', 'home');
    } else if (n === 43 || code === '43A') {
      if (code === '43A') {
        hotspot('进入巡护主页', 1033, 366, 197, 238, () => openFeature('home'));
        const phone = hotspot('打开手机竖版', 1270, 366, 197, 238, () => location.assign('mobile.html'));
        phone.title = '打开手机竖版';
      }
      link('进入巡护主页', 'home');
      button(tools, '查看手机竖版', () => location.assign('mobile.html'));
    } else if (n === 45) {
      link('观看巡山护林员', 'cinema', 2);
    } else if (n === 46) {
      [[28,34], [29,35], [30,43], [31,27], [39,40], [37,42], [44,45]].forEach(([a,b], i) => {
        const y = 302 + i * 84;
        hotspot('查看第 ' + a + ' 页', 78, y, 1356, 84, () => jump(a));
        hotspot('查看第 ' + b + ' 页', 1434, y, 89, 84, () => jump(b));
      });
      hint('点击表格右侧的页码跳转');
    } else if (n === 47) {
      const checklist = ['角色原稿', '标记与图案', '屏幕输出', '印刷与实物'];
      function count() { return '已核验 ' + checks.size + ' / 4'; }
      hint(count());
      checklist.forEach((name, i) => {
        const item = hotspot(name, 69, 240 + i * 166, 792, 141, () => {
          if (checks.has(i)) checks.delete(i);
          else checks.add(i);
          item.setAttribute('aria-pressed', checks.has(i));
          tools.firstChild.textContent = count();
        }, 'vi-check');
        item.setAttribute('aria-pressed', checks.has(i));
      });
      hint('点击条目进行核验');
    } else if (n === 48) {
      button(tools, '回到封面', () => jump(1));
      link('返回巡护主页', 'home');
    } else {
      const focus = {
        8: [478, 556, '查看留白'], 10: [1280, 458, '查看装备'], 20: [1180, 550, '查看字号'],
        21: [380, 532, '查看虎纹'], 23: [990, 565, '查看图标'], 24: [540, 560, '查看网格'],
        34: [1098, 410, '查看提示牌'], 35: [460, 524, '查看导视'], 36: [1132, 559, '查看联络卡'],
        38: [480, 540, '查看封面'], 40: [988, 460, '查看吊牌'], 41: [1098, 562, '查看印花'],
        42: [501, 560, '查看胸前印花'], 44: [1260, 560, '查看头像']
      }[n];
      if (focus) button(tools, focus[2], () => magnify(2.25, focus[0] / 1600, focus[1] / 1000));
      hint('双击图片放大，拖动查看');
    }
  }

  function startPointer(event) {
    if (event.button !== 0) return;
    touches.set(event.pointerId, event);
    gesture = {x: event.clientX, y: event.clientY, center: [...center], zoom, moved: false};
    if (touches.size === 2) {
      const [a,b] = touches.values();
      gesture.span = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1;
      gesture.moved = true;
    }
  }

  function movePointer(event) {
    if (!gesture || !touches.has(event.pointerId)) return;
    touches.set(event.pointerId, event);
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    if (!gesture.moved && Math.hypot(dx, dy) < 8) return;
    gesture.moved = true;
    if (!viewport.hasPointerCapture(event.pointerId)) viewport.setPointerCapture(event.pointerId);
    if (gesture.span && touches.size === 2) {
      const [a,b] = touches.values();
      const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      magnify(Math.max(1, Math.min(5, gesture.zoom * distance / gesture.span)), ...gesture.center);
    } else if (zoom > 1) {
      center = [gesture.center[0] - dx / sheet.clientWidth, gesture.center[1] - dy / sheet.clientHeight];
      positionSheet();
    }
  }

  function finishPointer(event) {
    if (!touches.delete(event.pointerId) || !gesture) return;
    const {x, y, span, moved} = gesture;
    gesture = null;
    if (event.type === 'pointercancel') return;
    if (moved || span) {
      lastDrag = performance.now();
      const dx = event.clientX - x;
      if (zoom === 1 && !span && Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(event.clientY - y) * 1.4) {
        showPage(current + (dx < 0 ? 1 : -1));
      }
      return;
    }
    if (event.target.closest('button')) return;
    if (lastTap && performance.now() - lastTap.time < 350 && Math.hypot(x - lastTap.x, y - lastTap.y) < 36) {
      zoomAt(x, y);
      lastTap = null;
    } else lastTap = {x, y, time: performance.now()};
  }

  viewport.addEventListener('pointerdown', startPointer);
  viewport.addEventListener('pointermove', movePointer);
  viewport.addEventListener('pointerup', finishPointer);
  viewport.addEventListener('pointercancel', finishPointer);
  viewport.addEventListener('click', event => {
    if (event.detail && performance.now() - lastDrag < 270) event.stopPropagation();
  }, true);
  new ResizeObserver(positionSheet).observe(viewport);
  zoomButton.onclick = () => magnify(zoom > 1 ? 1 : 2.6);
  gridToggle.onclick = () => overview(!reader.classList.contains('vi-overview'));
  find('reload').onclick = () => showPage(current);
  find('prev').onclick = () => showPage(current - 1);
  find('next').onclick = () => showPage(current + 1);
  find('close').onclick = () => reader.close();
  reader.oncancel = event => {
    if (reader.classList.contains('vi-overview')) {
      event.preventDefault();
      overview(false);
    } else if (zoom > 1) {
      event.preventDefault();
      magnify();
    }
  };
  reader.onkeydown = event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    event.stopPropagation();
    const pagesByKey = {ArrowLeft:current-1, ArrowRight:current+1, Home:0, End:pages.length-1};
    if (Object.hasOwn(pagesByKey, event.key)) {
      event.preventDefault();
      showPage(pagesByKey[event.key]);
    }
  };
  reader.onclose = () => {
    clearTimeout(toastTimer);
    gesture = null;
    touches.clear();
    art.replaceChildren();
    if (!document.querySelector('dialog[open]')) restoreFocus?.focus({preventScroll:true});
  };
  window.HWWManual = {
    open(code) {
      if (!strip.children.length) fillIndex();
      if (!reader.open) {
        restoreFocus = document.activeElement;
        reader.showModal();
      }
      showPage(code == null ? current : Math.max(0, labels.indexOf(pageCode(code))));
    }
  };
})();
