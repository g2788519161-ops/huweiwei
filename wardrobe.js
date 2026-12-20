(() => {
  "use strict";
  const base = "assets/wardrobe/";
  const views = [
    { id: "front", title: "正面" },
    { id: "side", title: "侧面" },
    { id: "back", title: "背面" }
  ];
  const scenes = [
    { id: "patrol-path", title: "巡山路径", focusX: .42, focusY: .58 },
    { id: "fire-dawn", title: "火情现场", focusX: .10 },
    { id: "station", title: "消防中心", focusX: .42, focusY: 0 }
  ];
  const outfits = [
    {
      id: "patrol", title: "日常巡护", backdrop: "patrol-path",
      details: [
        [81, 6, "巡护帽", "橙色帽檐下露出三道虎纹，帽徽就在正中间。"],
        [72, 52, "巡护臂章", "臂章和帽徽用的是同一枚标记，侧身也能认出虎威威。"],
        [76, 49, "森林消防背标", "转过身去，背上的“森林消防”四个字正好在反光带上方。"]
      ]
    },
    {
      id: "rescue", title: "火情全装", backdrop: "fire-dawn",
      details: [
        [87, 24, "护目镜", "透明镜片护住双眼，两边的黑色扣带绕到头盔后方。"],
        [92, 32, "背负架", "从侧面能看清背架的位置，黑色肩带从背部延伸到胸前。"],
        [84, 55, "背负式风力灭火机", "灭火机背在身后，右侧的软管连接风筒。"]
      ]
    },
    {
      id: "training", title: "战巡服", backdrop: "station",
      details: [
        [83, 7, "消防头盔", "红色头盔两侧留出虎耳，正面印着和巡护帽相同的徽章。"],
        [72, 58, "反光带", "从胸前到袖口，再到裤脚，都能找到一圈圈亮色条带。"],
        [89, 29, "头盔系带", "看头盔后方，两条黑色系带沿着虎威威的脸颊向下延伸。"]
      ]
    }
  ];
  const icons = {
    close: "M6 6l12 12M6 18 18 6",
    next: "m9 5 7 7-7 7",
    prev: "m15 5-7 7 7 7",
    plus: "M5 12h14M12 5v14",
    camera: "M3 6h4l2-3h6l2 3h4a1 1 0 0 1 1 1v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a1 1 0 0 1 1-1ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
    download: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
    shuffle: "M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3c2 0 3-1 4-3m4-6c1-2 2-3 4-3h3m-3-3 3 3-3 3"
  };
  const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[name] + '"/></svg>';
  const imageUrl = name => base + name + ".webp";

  let dialog;
  let caller;
  let outfit = 0;
  let angle = 0;
  let scene = 0;
  let generation = 0;
  let available = false;
  let swipe = null;
  const select = selector => dialog.querySelector(selector);
  const all = selector => dialog.querySelectorAll(selector);
  const slot = type => select('[data-ward="' + type + '"]');

  function buttons(type, items) {
    return items.map((item, index) => {
      const name = type === "outfit" ? item.id + "-icon" : item.id;
      const photo = type === "angle" ? "" : '<img alt="" src="' + imageUrl(name) + '">';
      return '<button data-ward="' + type + '" data-index="' + index + '" aria-pressed="false">' +
        photo + '<span>' + item.title + '</span></button>';
    }).join("");
  }

  function build() {
    dialog = document.createElement("dialog");
    dialog.id = "wardrobe";
    dialog.setAttribute("aria-labelledby", "ward-title");
    dialog.innerHTML = `
      <button class="wd-close" data-ward="close" aria-label="关闭换装间">${icon("close")}</button>
      <div class="wd-room">
        <div class="wd-stage">
          <img class="wd-bg" alt="" draggable="false">
          <div class="wd-heading">
            <img src="assets/paw.svg" alt="">
            <h2 id="ward-title">虎威威换装间</h2>
          </div>
          <div class="wd-stagebody">
            <div class="wd-model">
              <div class="wd-ground"></div>
              <img class="wd-character" draggable="false" alt="">
              <button class="wd-hotspot" data-ward="inspect" aria-expanded="false"
                aria-controls="wd-details" hidden>${icon("plus")}</button>
            </div>
            <button data-ward="prev" class="wd-prev" aria-label="上一个角度">${icon("prev")}</button>
            <button data-ward="next" class="wd-next" aria-label="下一个角度">${icon("next")}</button>
            <div class="wd-note" id="wd-details" role="status" hidden>
              <strong></strong><p></p>
              <button aria-label="收起说明" data-ward="collapse">${icon("close")}</button>
            </div>
            <div class="wd-state" role="status" hidden>
              <span></span><button data-ward="retry" hidden>重试</button>
            </div>
          </div>
          <div class="wd-angles" role="group" aria-label="观察角度">${buttons("angle", views)}</div>
        </div>
        <div class="wd-options">
          <div class="wd-group-row">
            <h3>选择装束</h3>
            <button data-ward="shuffle">${icon("shuffle")}随机搭配</button>
          </div>
          <div class="wd-suits" role="group" aria-label="选择装束">${buttons("outfit", outfits)}</div>
          <h3>选择场景</h3>
          <div class="wd-places" role="group" aria-label="选择场景">${buttons("scene", scenes)}</div>
          <button class="wd-primary" data-ward="card" disabled>${icon("camera")}制作角色卡</button>
          <p class="wd-hint">左右滑动切换角度，点 ＋ 认识装备。</p>
        </div>
      </div>
      <div class="wd-export" hidden>
        <img alt="虎威威角色卡">
        <div>
          <h3>我的巡护角色卡</h3>
          <p>长按图片或点击下方按钮保存。</p>
          <a class="wd-primary" download>${icon("download")}保存角色卡</a>
          <button class="wd-again" data-ward="edit">继续换装</button>
        </div>
      </div>`;
    document.body.append(dialog);
    dialog.addEventListener("click", handleClick);
    dialog.addEventListener("keydown", event => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.stopPropagation();
      if (!select(".wd-export").hidden) return;
      event.preventDefault();
      turn(event.key === "ArrowLeft" ? -1 : 1);
    });
    dialog.addEventListener("cancel", event => {
      if (!select(".wd-export").hidden) {
        event.preventDefault();
        edit();
      } else if (!select(".wd-note").hidden) {
        event.preventDefault();
        inspect(false);
        slot("inspect").focus();
      }
    });
    dialog.addEventListener("close", () => {
      // A second deep link may reopen the same dialog before close is delivered.
      if (dialog.open) return;
      generation++;
      swipe = null;
      removeCard();
      if (caller?.isConnected) caller.focus({ preventScroll: true });
    });
    const stage = select(".wd-stagebody");
    stage.addEventListener("pointerdown", event => {
      if (!event.isPrimary || event.target.closest("button")) return;
      inspect(false);
      swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
      stage.setPointerCapture(event.pointerId);
    });
    stage.addEventListener("pointerup", event => {
      if (!swipe || swipe.id !== event.pointerId) return;
      const dx = event.clientX - swipe.x;
      const dy = event.clientY - swipe.y;
      if (Math.abs(dx) > Math.max(32, Math.abs(dy))) turn(dx < 0 ? 1 : -1);
      swipe = null;
    });
    stage.addEventListener("pointercancel", () => { swipe = null; });
  }

  function inspect(show) {
    const note = select(".wd-note");
    note.hidden = !show;
    slot("inspect").setAttribute("aria-expanded", String(show));
    if (show) {
      const [, , label, detail] = outfits[outfit].details[angle];
      note.querySelector("strong").textContent = label;
      note.querySelector("p").textContent = detail;
    }
  }

  function chooseOutfit(index) {
    outfit = index;
    scene = scenes.findIndex(place => place.id === outfits[index].backdrop);
  }

  function handleClick(event) {
    const control = event.target.closest("[data-ward]");
    if (!control) return;
    const index = Number(control.dataset.index);
    switch (control.dataset.ward) {
      case "close": dialog.close(); return;
      case "prev": turn(-1); return;
      case "next": turn(1); return;
      case "angle": angle = index; break;
      case "scene": scene = index; break;
      case "outfit": chooseOutfit(index); break;
      case "shuffle":
        chooseOutfit((outfit + 1 + Math.floor(Math.random() * 2)) % outfits.length);
        angle = Math.floor(Math.random() * views.length);
        break;
      case "inspect": inspect(select(".wd-note").hidden); return;
      case "collapse": inspect(false); slot("inspect").focus(); return;
      case "card": createCard(); return;
      case "edit": edit(); return;
      case "retry": break;
      default: return;
    }
    render();
  }

  function turn(step) {
    angle = (angle + step + views.length) % views.length;
    render();
  }

  async function loadPicture(url) {
    const picture = new Image();
    picture.src = url;
    await picture.decode();
    return picture;
  }

  function reveal(selector, picture) {
    const prior = select(selector);
    if (prior.src === picture.src) return;
    picture.className = prior.className;
    picture.draggable = false;
    prior.replaceWith(picture);
  }

  function progress(text = "", retry = false) {
    const status = select(".wd-state");
    status.hidden = !text;
    status.querySelector("span").textContent = text;
    slot("retry").hidden = !retry;
  }

  async function render() {
    const token = ++generation;
    const suit = outfits[outfit];
    const view = views[angle];
    const place = scenes[scene];
    inspect(false);
    available = false;
    slot("card").disabled = true;
    const hotspot = slot("inspect");
    hotspot.hidden = true;
    for (const [type, value] of Object.entries({ outfit, angle, scene })) {
      all('[data-ward="' + type + '"]').forEach((button, i) => {
        button.setAttribute("aria-pressed", String(i === value));
      });
    }
    progress();
    const delay = setTimeout(() => {
      if (token === generation) progress("正在换装…");
    }, 350);
    try {
      const [model, background] = await Promise.all([
        loadPicture(imageUrl(suit.id + "-" + view.id)),
        loadPicture(imageUrl(place.id))
      ]);
      if (token !== generation) return;
      model.alt = "虎威威 · " + suit.title + " · " + view.title;
      background.alt = "";
      background.style.objectPosition = ((place.focusX ?? .5) * 100) + "% " + ((place.focusY ?? .44) * 100) + "%";
      dialog.dataset.scene = place.id;
      reveal(".wd-bg", background);
      reveal(".wd-character", model);
      const [x, y, label] = suit.details[angle];
      hotspot.style.left = x + "%";
      hotspot.style.top = y + "%";
      hotspot.setAttribute("aria-label", "认识" + label);
      hotspot.hidden = false;
      available = true;
      slot("card").disabled = false;
      progress();
    } catch {
      if (token === generation) progress("装束加载失败", true);
    } finally {
      clearTimeout(delay);
    }
  }

  function createCard() {
    if (!available) return;
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1440;
    const ctx = canvas.getContext("2d");
    const backdrop = select(".wd-bg");
    const character = select(".wd-character");
    const scale = Math.max(canvas.width / backdrop.naturalWidth, canvas.height / backdrop.naturalHeight);
    const width = backdrop.naturalWidth * scale;
    const height = backdrop.naturalHeight * scale;
    const place = scenes[scene];
    const station = place.id === "station";
    const offsetX = (canvas.width - width) * (place.focusX ?? .5);
    ctx.drawImage(backdrop, offsetX, (canvas.height - height) * (place.focusY ?? .44), width, height);
    const fade = ctx.createLinearGradient(0, 0, 0, 1440);
    fade.addColorStop(0, station ? "#032a2510" : "#032a25dd");
    fade.addColorStop(.28, "#083c3214");
    fade.addColorStop(.62, "#083c3222");
    fade.addColorStop(.88, "#032a25f7");
    fade.addColorStop(1, "#032a25");
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 1080, 1440);
    if (!station) {
      ctx.fillStyle = "#d8f638";
      ctx.font = "bold 32px Arial";
      ctx.fillText("HU WEIWEI    /    FOREST PATROL", 66, 84);
      ctx.font = "900 82px sans-serif";
      ctx.fillStyle = "#fff9e9";
      ctx.fillText("绿水青山守护者", 62, 190);
    }
    ctx.save();
    ctx.translate(540, 1153);
    ctx.scale(1, .12);
    const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 355);
    shadow.addColorStop(0, "#001914cc");
    shadow.addColorStop(1, "#00191400");
    ctx.fillStyle = shadow;
    ctx.fillRect(-355, -355, 710, 710);
    ctx.restore();
    const characterHeight = station ? 850 : 920;
    const characterWidth = characterHeight * character.naturalWidth / character.naturalHeight;
    ctx.drawImage(character, (canvas.width - characterWidth) / 2, 1160 - characterHeight, characterWidth, characterHeight);
    if (station) {
      ctx.save();
      ctx.fillStyle = "#fff9e9";
      ctx.font = "900 58px sans-serif";
      ctx.textAlign = "right";
      ctx.fillText("绿水青山守护者", 1012, 1275);
      ctx.restore();
    }
    ctx.fillStyle = "#d8f638";
    ctx.font = "bold 58px sans-serif";
    ctx.fillText(outfits[outfit].title, 66, 1275);
    ctx.fillStyle = "#fff9e9";
    ctx.font = "bold 34px sans-serif";
    ctx.fillText("虎威威   /   " + scenes[scene].title, 69, 1342);
    ctx.textAlign = "right";
    ctx.fillText("森林防火  人人有责", 1012, 1342);
    try {
      const src = canvas.toDataURL("image/jpeg", .94);
      if (!src.startsWith("data:image/jpeg")) throw new Error("Missing canvas output");
      const result = select(".wd-export");
      const save = result.querySelector("a");
      result.querySelector("img").src = src;
      save.href = src;
      save.download = ["虎威威", outfits[outfit].title, views[angle].title, scenes[scene].title].join("-") + ".jpg";
      select(".wd-room").hidden = true;
      result.hidden = false;
      save.focus({ preventScroll: true });
    } catch {
      progress("请在在线网站中制作角色卡");
    }
  }

  function removeCard() {
    const result = select(".wd-export");
    result.hidden = true;
    result.querySelector("img").removeAttribute("src");
    result.querySelector("a").removeAttribute("href");
    select(".wd-room").hidden = false;
  }

  function edit() {
    removeCard();
    slot("card").focus({ preventScroll: true });
  }

  function open(initial, view) {
    if (!dialog) build();
    if (Number.isInteger(initial) && outfits[initial]) {
      chooseOutfit(initial);
      angle = Math.max(0, views.findIndex(item => item.id === view));
    }
    if (!dialog.open) {
      caller = document.activeElement;
      dialog.showModal();
    }
    removeCard();
    render();
    slot("close").focus({ preventScroll: true });
  }

  window.HWWWardrobe = { open };
})();
