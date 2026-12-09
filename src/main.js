import figlet from "figlet";
import fontNames from "./fontNames.json";

const BASE = import.meta.env.BASE_URL;

// ---------- DOM ----------
const els = {
  inputText: document.getElementById("input-text"),
  charCount: document.getElementById("char-count"),
  inputFont: document.getElementById("input-font"),
  inputSize: document.getElementById("input-size"),
  sizeValue: document.getElementById("size-value"),
  inputWidth: document.getElementById("input-width"),
  inputColor: document.getElementById("input-color"),
  inputColorHex: document.getElementById("input-color-hex"),
  inputBg: document.getElementById("input-bg"),
  inputBgHex: document.getElementById("input-bg-hex"),
  output: document.getElementById("output"),
  outputEmpty: document.getElementById("output-empty"),
  outputStats: document.getElementById("output-stats"),
  btnCopy: document.getElementById("btn-copy"),
  btnDownload: document.getElementById("btn-download"),
  btnPng: document.getElementById("btn-png"),
  btnReset: document.getElementById("btn-reset"),
  btnZoomIn: document.getElementById("btn-zoom-in"),
  btnZoomOut: document.getElementById("btn-zoom-out"),
  btnSelect: document.getElementById("btn-select"),
  btnGallery: document.getElementById("btn-gallery"),
  gallery: document.getElementById("gallery"),
  galleryMore: document.getElementById("gallery-more"),
  galleryCount: document.getElementById("gallery-count"),
  btnGalleryMore: document.getElementById("btn-gallery-more"),
  btnBackToTop: document.getElementById("btn-back-to-top"),
  toast: document.getElementById("toast"),
  btnAbout: document.getElementById("btn-about"),
  aboutModal: document.getElementById("about-modal"),
};

// ---------- State ----------
const DEFAULTS = {
  text: "Hello World",
  font: "Standard",
  size: 16,
  width: 0,
  color: "#000000",
  bg: "#ffffff",
};

const STORAGE_KEY = "art-strings-settings";

function loadState() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    /* ignore */
  }
  return { ...DEFAULTS, ...saved };
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
}

const state = loadState();
if (!fontNames.includes(state.font)) state.font = DEFAULTS.font;

// ---------- Font loading ----------
const loadedFonts = new Set();

async function loadFont(name) {
  if (loadedFonts.has(name)) return;
  const url = `${BASE}fonts/${encodeURIComponent(name)}.flf`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`字体 "${name}" 加载失败（HTTP ${res.status}）`);
  }
  const data = await res.text();
  figlet.parseFont(name, data);
  loadedFonts.add(name);
}

// ---------- Rendering ----------
let renderSeq = 0;

function debounce(fn, ms = 140) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

function isEmpty(text) {
  return text == null || text.trim() === "";
}

async function render() {
  const seq = ++renderSeq;
  const text = els.inputText.value;

  if (isEmpty(text)) {
    els.output.textContent = "";
    els.output.hidden = true;
    els.outputEmpty.hidden = false;
    updateStats("");
    return;
  }

  els.outputEmpty.hidden = true;
  els.output.hidden = false;

  try {
    await loadFont(state.font);
    if (seq !== renderSeq) return; // a newer render took over
    const result = figlet.textSync(text, {
      font: state.font,
      width: state.width || -1,
    });
    if (seq !== renderSeq) return;
    els.output.textContent = result;
    updateStats(result);
  } catch (err) {
    if (seq !== renderSeq) return;
    els.output.textContent = `渲染出错：${err.message}`;
    updateStats("");
  }
}

function updateStats(text) {
  if (!text) {
    els.outputStats.textContent = "";
    return;
  }
  const lines = text.split("\n").length;
  const cols = Math.max(0, ...text.split("\n").map((l) => l.length));
  els.outputStats.textContent = `${lines} 行 × 最宽 ${cols} 字符`;
}

// ---------- UI updates ----------
function applyStyle() {
  els.output.style.fontSize = `${state.size}px`;
  els.output.style.color = state.color;
  els.output.style.backgroundColor = state.bg;
  els.sizeValue.textContent = `${state.size}px`;
}

function syncColorInputs() {
  els.inputColor.value = state.color;
  els.inputColorHex.value = state.color;
  els.inputBg.value = state.bg;
  els.inputBgHex.value = state.bg;
}

function updateCharCount() {
  els.charCount.textContent = `${els.inputText.value.length} / 500`;
}

function refresh() {
  applyStyle();
  syncColorInputs();
  render();
}

// ---------- Font dropdown ----------
function populateFonts() {
  els.inputFont.innerHTML = "";
  for (const name of fontNames) {
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    els.inputFont.appendChild(opt);
  }
  els.inputFont.value = state.font;
}

// ---------- Actions ----------
async function copyOutput() {
  const text = currentArtText();
  if (!text) {
    showToast("没有可复制的内容，请先输入文字");
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  els.btnCopy.textContent = "已复制 ✓";
  els.btnCopy.classList.add("copied");
  showToast("已复制纯字符（大小与颜色请在目标文档里设置）");
  setTimeout(() => {
    els.btnCopy.textContent = "复制";
    els.btnCopy.classList.remove("copied");
  }, 1500);
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// ---- 轻提示 ----
let toastTimer = null;

function showToast(message, action) {
  const toast = els.toast;
  toast.innerHTML = "";
  const textEl = document.createElement("span");
  textEl.textContent = message;
  toast.appendChild(textEl);

  if (action) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "toast-action";
    btn.textContent = action.label;
    btn.addEventListener("click", () => {
      action.onClick();
      hideToast();
    });
    toast.appendChild(btn);
  }

  toast.hidden = false;
  // 强制回流，使进场动画生效
  void toast.offsetWidth;
  toast.classList.add("is-visible");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, action ? 8000 : 3000);
}

function hideToast() {
  clearTimeout(toastTimer);
  els.toast.classList.remove("is-visible");
  toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, 200);
}

const MONO_STACK =
  '"Cascadia Code", "SF Mono", "JetBrains Mono", Consolas, "Courier New", monospace';

function buildDownloadFilename(ext) {
  const font = state.font.replace(/[\\/:*?"<>|]+/g, "-").trim() || "font";
  return `ascii-${font}.${ext}`.replace(/\s+/g, "-");
}

function currentArtText() {
  const text = els.output.textContent;
  return text && text.trim() ? text : "";
}

// 通用保存：优先 File System Access API（原生“另存为”，文件名可靠），
// 否则回退 a[download]。
async function saveBlob(blob, filename, { description, accept, textFallback }) {
  if (canUseFilePicker()) {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: filename,
        types: [{ description, accept }],
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      showToast(`已保存 ${handle.name}`);
      return;
    } catch (err) {
      if (err && err.name === "AbortError") {
        showToast("已取消保存");
        return;
      }
      // SecurityError / NotAllowedError / 不支持 等，走下面的兜底方案
    }
  }

  // 旧版 Edge / IE
  if (typeof navigator.msSaveBlob === "function") {
    navigator.msSaveBlob(blob, filename);
    showToast(`已保存 ${filename}`);
    return;
  }

  const fallback = () =>
    textFallback ? openTextFallback(textFallback, filename) : openBlobFallback(blob);

  let url = null;
  try {
    url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    a.style.display = "none";
    document.body.appendChild(a);
    a.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true, view: window })
    );

    // 关键：不要同步 remove/revoke，否则部分浏览器会中断下载
    setTimeout(() => {
      a.remove();
      if (url) URL.revokeObjectURL(url);
    }, 10000);

    showToast(`已开始下载 ${filename}`, {
      label: "文件名不对？点此打开",
      onClick: fallback,
    });
  } catch (err) {
    fallback();
  }
}

// 下载纯文本（只有字符，不含字号 / 颜色）
async function downloadOutput() {
  const text = currentArtText();
  if (!text) {
    showToast("没有可下载的内容，请先输入文字");
    return;
  }

  const contents = text.endsWith("\n") ? text : text + "\n";
  await saveBlob(
    new Blob([contents], { type: "text/plain;charset=utf-8" }),
    buildDownloadFilename("txt"),
    {
      description: "纯文本文件",
      accept: { "text/plain": [".txt"] },
      textFallback: contents,
    }
  );
}

// 把当前字号 / 颜色烘焙进画布
function renderArtToCanvas(text) {
  const size = state.size;
  const lineHeight = Math.round(size * 1.1);
  const lines = text.replace(/\n+$/, "").split("\n");

  const probe = document.createElement("canvas").getContext("2d");
  probe.font = `${size}px ${MONO_STACK}`;
  let maxWidth = 0;
  for (const line of lines) {
    maxWidth = Math.max(maxWidth, probe.measureText(line).width);
  }

  const pad = Math.round(size * 0.6);
  const cssWidth = Math.ceil(maxWidth) + pad * 2;
  const cssHeight = lines.length * lineHeight + pad * 2;

  // 2 倍分辨率保证清晰，超大图自动降级并封顶
  const scale = Math.max(
    1,
    Math.min(2, 12000 / Math.max(cssWidth, cssHeight, 1))
  );

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(cssWidth * scale);
  canvas.height = Math.round(cssHeight * scale);

  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  ctx.fillStyle = state.bg;
  ctx.fillRect(0, 0, cssWidth, cssHeight);
  ctx.font = `${size}px ${MONO_STACK}`;
  ctx.fillStyle = state.color;
  ctx.textBaseline = "top";

  lines.forEach((line, i) => {
    ctx.fillText(line, pad, pad + i * lineHeight + (lineHeight - size) / 2);
  });

  return canvas;
}

// 下载 PNG：图片会带上当前的字号与颜色
async function downloadPng() {
  const text = currentArtText();
  if (!text) {
    showToast("没有可下载的内容，请先输入文字");
    return;
  }

  const canvas = renderArtToCanvas(text);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) {
    showToast("生成 PNG 失败，请重试");
    return;
  }

  await saveBlob(blob, buildDownloadFilename("png"), {
    description: "PNG 图片",
    accept: { "image/png": [".png"] },
  });
}

function openBlobFallback(blob) {
  const url = URL.createObjectURL(blob);
  const win = window.open(url, "_blank");
  if (!win) {
    showToast("下载被浏览器拦截，请允许本站下载后重试");
    return;
  }
  showToast("已在新标签页打开图片，可右键另存");
}

function canUseFilePicker() {
  return (
    typeof window.showSaveFilePicker === "function" &&
    window.isSecureContext &&
    window.self === window.top
  );
}

// 兜底：在新标签页里直接展示纯文本，可 Ctrl+S 另存
function openTextFallback(text, filename) {
  const win = window.open("", "_blank");
  if (!win) {
    showToast("下载被浏览器拦截，请允许本站下载或手动复制文本");
    return;
  }
  win.document.title = filename;
  win.document.body.style.margin = "0";
  win.document.body.innerHTML = `<pre style="margin:0;padding:16px;font:14px/1.4 Consolas,monospace;white-space:pre;">${escapeHtml(
    text
  )}</pre>`;
  win.document.close();
  showToast("已在新标签页打开，可用 Ctrl+S 保存");
}

function selectOutput() {
  if (document.selection) {
    const range = document.body.createTextRange();
    range.moveToElementText(els.output);
    range.select();
  } else {
    const range = document.createRange();
    range.selectNodeContents(els.output);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }
}

function resetAll() {
  Object.assign(state, DEFAULTS);
  els.inputText.value = state.text;
  els.inputFont.value = state.font;
  els.inputSize.value = state.size;
  els.inputWidth.value = state.width;
  saveState(state);
  updateCharCount();
  refresh();
}

function stepSize(delta) {
  state.size = Math.min(120, Math.max(6, state.size + delta));
  els.inputSize.value = state.size;
  onSettingsChanged();
}

// ---------- Gallery (Test All) ----------
// 优化：分页 + 限流，避免一次性渲染 332 个字体造成卡顿。
const GALLERY_SAMPLE = "Aa 123";
const GALLERY_PAGE_SIZE = 48;
const GALLERY_CONCURRENCY = 6;

const galleryState = {
  open: false,
  shown: 0,
  queue: [],
  active: 0,
  token: 0, // 每次重置网格时 +1，用于丢弃过期的渲染结果
};

function createGalleryItem(name) {
  const item = document.createElement("div");
  item.className = "gallery-item";
  item.dataset.font = name;

  const head = document.createElement("div");
  head.className = "gallery-item-head";

  const nameEl = document.createElement("span");
  nameEl.className = "gallery-item-name";
  nameEl.textContent = name;

  const useBtn = document.createElement("button");
  useBtn.type = "button";
  useBtn.className = "gallery-item-use";
  useBtn.textContent = "使用";
  useBtn.addEventListener("click", () => useFontFromGallery(name));

  head.append(nameEl, useBtn);

  const loading = document.createElement("div");
  loading.className = "gallery-loading";
  loading.textContent = "加载中…";

  item.append(head, loading);
  return item;
}

function renderGalleryPage() {
  const list = fontNames;
  const slice = list.slice(
    galleryState.shown,
    galleryState.shown + GALLERY_PAGE_SIZE
  );

  if (slice.length) {
    const fragment = document.createDocumentFragment();
    for (const name of slice) fragment.appendChild(createGalleryItem(name));
    els.gallery.appendChild(fragment);
    galleryState.shown += slice.length;
    scheduleGalleryRenders();
  }

  updateGalleryFooter(list.length);
}

function resetGallery() {
  galleryState.token++;
  galleryState.shown = 0;
  galleryState.queue = [];
  els.gallery.innerHTML = "";
}

function scheduleGalleryRenders() {
  for (const item of els.gallery.querySelectorAll(
    ".gallery-item:not([data-done]):not([data-queued])"
  )) {
    item.dataset.queued = "true";
    galleryState.queue.push(item);
  }
  pumpGalleryQueue();
}

function pumpGalleryQueue() {
  while (
    galleryState.active < GALLERY_CONCURRENCY &&
    galleryState.queue.length
  ) {
    const item = galleryState.queue.shift();
    if (!item.isConnected) continue;
    galleryState.active++;
    renderGalleryItem(item).finally(() => {
      galleryState.active--;
      pumpGalleryQueue();
    });
  }
}

async function renderGalleryItem(item) {
  const token = galleryState.token;
  const name = item.dataset.font;
  const placeholder = item.querySelector(".gallery-loading");
  const pre = document.createElement("pre");
  pre.style.display = "none";
  item.appendChild(pre);

  try {
    await loadFont(name);
    if (token !== galleryState.token) return;
    pre.textContent = figlet.textSync(GALLERY_SAMPLE, { font: name, width: -1 });
  } catch (err) {
    if (token !== galleryState.token) return;
    pre.textContent = `（无法渲染：${err.message}）`;
  }

  if (token !== galleryState.token) return;
  item.dataset.done = "true";
  if (placeholder) placeholder.remove();
  pre.style.display = "";
}

function updateGalleryFooter(total) {
  const remaining = total - galleryState.shown;
  els.galleryCount.textContent = `已显示 ${galleryState.shown} / ${total}`;
  els.galleryMore.hidden = !galleryState.open || remaining <= 0;
}

function useFontFromGallery(name) {
  state.font = name;
  els.inputFont.value = name;
  saveState(state);
  render();
  els.output.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function toggleGallery() {
  galleryState.open = !galleryState.open;
  els.gallery.hidden = !galleryState.open;
  els.btnGallery.textContent = galleryState.open ? "收起预览" : "展开预览";

  if (galleryState.open) {
    if (els.gallery.children.length === 0) renderGalleryPage();
    updateGalleryFooter(fontNames.length);
  } else {
    els.galleryMore.hidden = true;
  }

  updateBackToTopVisibility();
}

// ----- 回到顶部 -----
const BACK_TO_TOP_THRESHOLD = 240;
let backToTopTicking = false;

function updateBackToTopVisibility() {
  const shouldShow =
    galleryState.open && window.scrollY > BACK_TO_TOP_THRESHOLD;
  els.btnBackToTop.classList.toggle("is-visible", shouldShow);
}

function onScroll() {
  if (backToTopTicking) return;
  backToTopTicking = true;
  requestAnimationFrame(() => {
    updateBackToTopVisibility();
    backToTopTicking = false;
  });
}

function scrollToTop() {
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  window.scrollTo({
    top: 0,
    behavior: reduceMotion ? "auto" : "smooth",
  });
}

// ---------- About 弹窗 ----------
let aboutOpener = null;

function openAbout() {
  aboutOpener = document.activeElement;
  els.aboutModal.hidden = false;
  document.body.style.overflow = "hidden";
  els.aboutModal.querySelector(".modal-card").focus();
}

function closeAbout() {
  if (els.aboutModal.hidden) return;
  els.aboutModal.hidden = true;
  document.body.style.overflow = "";
  if (aboutOpener && typeof aboutOpener.focus === "function") {
    aboutOpener.focus();
  }
  aboutOpener = null;
}

// ---------- Event wiring ----------
function onSettingsChanged() {
  saveState(state);
  refresh();
}

els.inputText.addEventListener("input", () => {
  state.text = els.inputText.value;
  updateCharCount();
  saveState(state);
  debounce(render)();
});

els.inputFont.addEventListener("change", () => {
  state.font = els.inputFont.value;
  onSettingsChanged();
});

els.inputSize.addEventListener("input", () => {
  state.size = Number(els.inputSize.value);
  onSettingsChanged();
});

els.inputWidth.addEventListener("input", () => {
  const v = Number(els.inputWidth.value);
  state.width = Number.isFinite(v) && v >= 0 ? v : 0;
  onSettingsChanged();
});

els.inputColor.addEventListener("input", () => {
  state.color = els.inputColor.value;
  onSettingsChanged();
});

els.inputColorHex.addEventListener("change", () => {
  const v = els.inputColorHex.value.trim();
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(v)) {
    state.color = v.toLowerCase();
    onSettingsChanged();
  } else {
    els.inputColorHex.value = state.color;
  }
});

els.inputBg.addEventListener("input", () => {
  state.bg = els.inputBg.value;
  onSettingsChanged();
});

els.inputBgHex.addEventListener("change", () => {
  const v = els.inputBgHex.value.trim();
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(v)) {
    state.bg = v.toLowerCase();
    onSettingsChanged();
  } else {
    els.inputBgHex.value = state.bg;
  }
});

els.btnCopy.addEventListener("click", copyOutput);
els.btnDownload.addEventListener("click", downloadOutput);
els.btnPng.addEventListener("click", downloadPng);
els.btnReset.addEventListener("click", resetAll);
els.btnSelect.addEventListener("click", selectOutput);
els.btnZoomIn.addEventListener("click", () => stepSize(4));
els.btnZoomOut.addEventListener("click", () => stepSize(-4));
els.btnGallery.addEventListener("click", toggleGallery);
els.btnGalleryMore.addEventListener("click", renderGalleryPage);
els.btnBackToTop.addEventListener("click", scrollToTop);
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll, { passive: true });

// About 弹窗
els.btnAbout.addEventListener("click", openAbout);
els.aboutModal.addEventListener("click", (event) => {
  if (event.target.hasAttribute("data-about-close")) closeAbout();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeAbout();
});

document.querySelectorAll("[data-size-step]").forEach((btn) => {
  btn.addEventListener("click", () => stepSize(Number(btn.dataset.sizeStep)));
});

// ---------- Init ----------
populateFonts();
els.inputText.value = state.text;
els.inputFont.value = state.font;
els.inputSize.value = state.size;
els.inputWidth.value = state.width;
updateCharCount();
refresh();
