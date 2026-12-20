(() => {
  'use strict';

  const chapters = [
    ['序', '封面与目录', 1], ['A', '形象档案', 3], ['B', '识别标记', 12],
    ['C', '视觉语言', 18], ['D', '表情与影像', 25], ['E', '公益传播', 28],
    ['F', '应用设计', 34], ['G', '使用指南', 49]
  ];
  const pages = [
 {
  "id": 1,
  "name": "封面",
  "code": "01"
 },
 {
  "id": 2,
  "name": "手册导览",
  "code": "02"
 },
 {
  "id": 49,
  "name": "创作路径",
  "code": "03"
 },
 {
  "id": 3,
  "name": "守护者的约定",
  "code": "04"
 },
 {
  "id": 4,
  "name": "识别特征",
  "code": "05"
 },
 {
  "id": 5,
  "name": "常态三视图",
  "code": "06"
 },
 {
  "id": 6,
  "name": "火情三视图",
  "code": "07"
 },
 {
  "id": 7,
  "name": "消防服三视图",
  "code": "08"
 },
 {
  "id": 8,
  "name": "比例与留白",
  "code": "09"
 },
 {
  "id": 9,
  "name": "动作谱系",
  "code": "10"
 },
 {
  "id": 10,
  "name": "形象使用",
  "code": "11"
 },
 {
  "id": 11,
  "name": "掌心松树",
  "code": "12"
 },
 {
  "id": 12,
  "name": "中文标准字",
  "code": "13"
 },
 {
  "id": 13,
  "name": "组合标记",
  "code": "14"
 },
 {
  "id": 14,
  "name": "保护空间与最小尺寸",
  "code": "15"
 },
 {
  "id": 15,
  "name": "色彩版本",
  "code": "16"
 },
 {
  "id": 16,
  "name": "标记使用禁例",
  "code": "17"
 },
 {
  "id": 17,
  "name": "版面色彩",
  "code": "18"
 },
 {
  "id": 18,
  "name": "常态色谱",
  "code": "19"
 },
 {
  "id": 19,
  "name": "火情色谱",
  "code": "20"
 },
 {
  "id": 21,
  "name": "三道虎纹",
  "code": "21"
 },
 {
  "id": 22,
  "name": "连续纹样",
  "code": "22"
 },
 {
  "id": 23,
  "name": "公共图标",
  "code": "23"
 },
 {
  "id": 24,
  "name": "版式网格",
  "code": "24"
 },
 {
  "id": 25,
  "name": "静态表情",
  "code": "25"
 },
 {
  "id": 26,
  "name": "动态表情",
  "code": "26"
 },
 {
  "id": 27,
  "name": "角色短片",
  "code": "27"
 },
 {
  "id": 28,
  "name": "入山检查",
  "code": "28"
 },
 {
  "id": 29,
  "name": "林间巡护",
  "code": "29"
 },
 {
  "id": 30,
  "name": "营地宣传",
  "code": "30"
 },
 {
  "id": 31,
  "name": "森林消防",
  "code": "31"
 },
 {
  "id": 32,
  "name": "浮岛海报",
  "code": "32"
 },
 {
  "id": 33,
  "name": "海报联展",
  "code": "33"
 },
 {
  "id": 34,
  "name": "入山提示牌",
  "code": "34"
 },
 {
  "id": 35,
  "name": "步道导视",
  "code": "35"
 },
 {
  "id": 36,
  "name": "办公文具",
  "code": "36"
 },
 {
  "id": 37,
  "name": "工作证件",
  "code": "37"
 },
 {
  "id": 38,
  "name": "巡护手记",
  "code": "38"
 },
 {
  "id": 39,
  "name": "自然教育",
  "code": "39"
 },
 {
  "id": 40,
  "name": "活动包装",
  "code": "40"
 },
 {
  "id": 41,
  "name": "帆布袋",
  "code": "41"
 },
 {
  "id": 42,
  "name": "志愿者服装",
  "code": "42"
 },
 {
  "id": 43,
  "name": "移动端传播",
  "code": "43"
 },
 {
  "id": 50,
  "name": "森林巡护交互网站",
  "code": "44"
 },
 {
  "id": 44,
  "name": "社交媒体",
  "code": "45"
 },
 {
  "id": 45,
  "name": "视频包装",
  "code": "46"
 },
 {
  "id": 51,
  "name": "收藏与随身系列",
  "code": "47"
 },
 {
  "id": 52,
  "name": "生活办公系列",
  "code": "48"
 },
 {
  "id": 46,
  "name": "应用索引",
  "code": "49"
 },
 {
  "id": 48,
  "name": "封底",
  "code": "50"
 }
];
  const pageCode = n => n==="43A"?"44":String(n).padStart(2,"0");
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
      const y = Math.floor(index / 7) / 7 * 100;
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
    picture.src = `assets/vi/${code}.webp?v=${code === "26" ? "duty2" : "50"}`;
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
    fragment.style.backgroundImage = `url("assets/vi/${pages[current].code}.webp?v=${pages[current].code === "26" ? "duty2" : "50"}")`;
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
    const n = pages[current].id;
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
      button(tools, '查看全部 50 页', () => overview(true));
    } else if (n === 2) {
      chapters.slice(1).forEach(([, title, first], i) => {
        hotspot(title, 648, 176 + i * 106, 868, 105, () => jump(first));
      });
      hint('点击目录中的章节跳转');
      button(tools, '交互网站 · 44', () => jump('43A'));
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
      button(tools, '查看组合方式', () => jump(14));
      button(tools, '查看深浅底', () => jump(16));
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
        const option = button(tools, ['组合', '留白', '配色', '禁例'][i], () => jump(first+1));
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
      const faceOrder = [0,6,2,4,3,7,1,5,8,9,10,11,12,13,14,15,16,17];
      (n === 25 ? stills : animated).forEach((name, i) => {
        if (n === 25) return inspect(name, 76 + i % 8 * 182, 256 + Math.floor(i / 8) * 331, 167, 223, 3.5);
        const x = 310 + i % 6 * 203, y = 216 + Math.floor(i / 6) * 228;
        const face = faceOrder[i];
        hotspot('播放' + name, x, y, 175, 175, () => openFeature('theatre', face), 'vi-play');
      });
      hint(n === 25 ? '轻点表情放大' : '轻点任一表情，播放动画');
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
        stampButton.textContent = active ? '重新盖章' : '点亮露营章';
        if (active) announce('无火露营 · 已盖章');
      }
      hotspot('无火露营盖章', 1247, 454, 150, 150, stamp, 'vi-stamp');
      const stampButton = button(tools, '点亮露营章', stamp, 'vi-link');
      link('参加巡护', 'home');
    } else if (n === 43 || n === 50) {
      if (n === 50) {
        hotspot('进入巡护主页', 1033, 366, 197, 238, () => openFeature('home'));
        const phone = hotspot('打开手机竖版', 1270, 366, 197, 238, () => location.assign('mobile.html'));
        phone.title = '打开手机竖版';
      }
      link('进入巡护主页', 'home');
      button(tools, '查看手机竖版', () => location.assign('mobile.html'));
    } else if (n === 45) {
      link('观看巡山护林员', 'cinema', 2);
    } else if (n === 46) {
      [[28,34], [29,35], [30,43], [31,27], [39,40], [37,42], [45,46]].forEach(([a,b], i) => {
        const y = 302 + i * 84;
        hotspot('查看第 ' + a + ' 页', 78, y, 1356, 84, () => jump(a));
        hotspot('查看第 ' + b + ' 页', 1434, y, 89, 84, () => jump(b));
      });
      hint('点击表格右侧的页码跳转');
    } else if(n===49){
      ['手绘线稿','矢量定色','三维造型'].forEach((t,i)=>button(tools,t,inspect(t,78+490*i,276,463,496,2)));
    } else if(n===51||n===52){
      const goods=n===51?['毛绒玩偶','周边手办','立体角色钥匙扣','消防帽钥匙扣']:['帆布袋','水杯','台历','角色 T 恤','角色签字笔','巡护款手机壳','加油款手机壳'];
      goods.forEach((t,i)=>{
        if(n===51)inspect(t,[78,564,1054,1054][i],i===3?558:243,464,i<2?548:231,2);
        else inspect(t,i?511+(i-1)%3*342:78,i>3?558:243,i?320:410,i?231:548,2);
      });hint('轻触周边，放大查看');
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
  reader.onclose = () => { if(reader.open)return;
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


