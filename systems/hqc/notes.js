"use strict";

// Preserve links from the original single-page guide.
const destinations = {
  "foundations.html": [],
  "rs.html": [
    "correction",
    "rs",
    "division",
    "roots",
    "locator",
    "evaluator"
  ],
  "rm.html": [
    "inner-code",
    "rm",
    "experiment",
    "byte",
    "count",
    "noise",
    "score3",
    "score2",
    "verdict",
    "hadamard",
    "peak"
  ],
  "security.html": [
    "assumptions",
    "search",
    "parity",
    "games",
    "failure",
    "agreement"
  ],
  "encryption.html": [
    "scheme",
    "pke",
    "encrypt",
    "decrypt",
    "parameters"
  ],
  "kem.html": [
    "encapsulation",
    "kem",
    "keygen-kem",
    "encaps",
    "decaps", "sizes"
  ]
};
const chinese = document.documentElement.lang === "zh-Hans";
const localized = file => chinese ? "zh-" + file : file;
const language = document.querySelector(".language");
if (language) {
  const other = language.getAttribute("href");
  const syncLanguage = () => language.href = other + location.hash;
  syncLanguage();
  window.addEventListener("hashchange", syncLanguage);
}

const definitions = {
  "foundations.html": {
    "hamming-weight": chinese ? "Hamming weight" : "Hamming weight",
    "hamming-distance": chinese ? "Hamming distance" : "Hamming distance",
    "binary-xor": chinese ? "二元加法（异或）" : "Binary addition (XOR)",
    "code": chinese ? "码与 codeword" : "Code and codeword",
    "def-2-2-1": chinese ? "线性码与 codeword" : "Linear code and codeword",
    "def-2-2-2": chinese ? "生成矩阵" : "Generator matrix",
    "dual-code": chinese ? "对偶码" : "Dual code",
    "def-2-2-3": chinese ? "校验矩阵" : "Parity-check matrix",
    "def-2-2-4": chinese ? "伴随式" : "Syndrome",
    "def-2-2-5": chinese ? "最小距离" : "Minimum distance",
    "unique-radius": chinese ? "唯一译码半径" : "Unique decoding radius",
    "cyclic-ring": chinese ? "二元循环环" : "Binary cyclic ring",
    "cyclic-shift": chinese ? "循环移位" : "Cyclic shift",
    "convolution": chinese ? "循环卷积" : "Cyclic convolution",
    "circulant": chinese ? "循环矩阵" : "Circulant matrix",
    "sparse": chinese ? "稀疏字" : "Sparse word",
    "pack": chinese ? "比特打包" : "Bit packing",
    "fixed-weight": chinese ? "定重字" : "Fixed-weight words",
    "prefix": chinese ? "前缀投影" : "Prefix projection",
    "spec-truncate": chinese ? "截断" : "Truncation",
    "def-2-2-6": chinese ? "准循环码" : "Quasi-cyclic codes",
    "def-2-2-7": chinese ? "系统准循环码" : "Systematic quasi-cyclic codes"
  },
  "rs.html": {
    "def-3-5-1": chinese ? "级联码" : "Concatenated codes",
    "def-3-5-2": chinese ? "Reed–Solomon" : "Reed–Solomon codes",
    "error-locator": chinese ? "错误定位多项式" : "Error locator polynomial",
    "error-evaluator": chinese ? "错误求值多项式" : "Error evaluator polynomial"
  },
  "rm.html": {
    "def-3-5-3": chinese ? "Reed–Muller" : "Reed–Muller codes",
    "walsh": chinese ? "Walsh–Hadamard 变换" : "Walsh–Hadamard transform"
  },
  "security.html": {
    "uniform-law": chinese ? "均匀分布" : "Uniform distribution",
    "def-2-3-1": chinese ? "SD分布" : "SD distribution",
    "def-2-3-2": chinese ? "计算型SD问题" : "Computational SD problem",
    "def-2-3-3": chinese ? "DSD问题" : "DSD problem",
    "def-2-3-4": chinese ? "B-QCSD分布" : "B-QCSD distribution",
    "qc-search": chinese ? "计算型QCSD问题" : "Computational QCSD",
    "def-2-3-5": chinese ? "B-DQCSD问题" : "B-DQCSD problem",
    "bit-parity": chinese ? "奇偶性" : "Parity",
    "spec-parity-spaces": chinese ? "奇偶受限空间" : "Parity-restricted spaces",
    "def-2-3-6": chinese ? "2-QCSD-P分布" : "2-QCSD-P distribution",
    "def-2-3-7": chinese ? "2-DQCSD-P问题" : "2-DQCSD-P problem",
    "def-2-3-8": chinese ? "3-QCSD-PT分布" : "3-QCSD-PT distribution",
    "def-2-3-9": chinese ? "3-DQCSD-PT问题" : "3-DQCSD-PT problem",
    "def-2-4-1": chinese ? "选择明文攻击下的公钥加密" : "PKE under chosen-plaintext attack",
    "def-2-4-2": chinese ? "自适应选择密文攻击下的密钥封装" : "KEM under adaptive chosen-ciphertext attack",
    "hypergeom": chinese ? "超几何分布" : "Hypergeometric distribution",
    "def-6-1-1": chinese ? "独立坐标" : "Independent coordinates",
    "def-6-1-2": chinese ? "相关超几何模型" : "Correlated hypergeometric model",
    "def-6-2-1": chinese ? "δ正确的公钥加密" : "δ-correct public-key encryption",
    "def-6-2-2": chinese ? "δ正确的密钥封装" : "δ-correct key encapsulation"
  },
  "encryption.html": {
    "pke-definition": chinese ? "公钥加密" : "Public-key encryption"
  },
  "kem.html": {
    "kem-definition": chinese ? "密钥封装机制" : "Key encapsulation mechanism"
  }
};

function followFragment() {
  const id = location.hash.slice(1);
  if (!id) return;
  const target = document.getElementById(id);
  if (!target) {
    const page = Object.keys(destinations).find(file => destinations[file].includes(id) || Object.hasOwn(definitions[file], id));
    if (page) location.replace(localized(page) + location.hash);
    else if (!sidebar) location.replace(localized("foundations.html") + location.hash);
    return;
  }
  const note = target.closest("details");
  if (note) note.open = true;
  target.scrollIntoView({behavior:"instant"});
}
window.addEventListener("hashchange", followFragment);

const sidebar = document.querySelector("nav");
renderMathInElement(document.querySelector("main"), {
  delimiters: [
    {left:"\\(", right:"\\)", display:false},
    {left:"\\[", right:"\\]", display:true},
  ],
  throwOnError:true,
});
if (sidebar) {
const pages = [...sidebar.querySelectorAll(".part")];
const currentFile = location.pathname.split("/").pop().replace(/^zh-/, "") || "index.html";
const lessons = document.getElementById("lesson-picker");
const terms = document.getElementById("term-picker");
const mode = document.getElementById("note-mode");
const narrow = matchMedia("(max-width:800px)");

for (const link of sidebar.querySelectorAll("a")) {
  const label = link.classList.contains("topic") ? "↳ " + link.textContent : link.textContent;
  lessons.add(new Option(label, link.getAttribute("href")));
}
for (const link of pages) {
  const file = link.hasAttribute("aria-current") ? currentFile : link.getAttribute("href").replace(/^zh-/, "");
  const group = document.createElement("optgroup");
  group.label = link.textContent;
  for (const [id,name] of Object.entries(definitions[file])) {
    group.append(new Option(name, (file === currentFile ? "" : localized(file)) + "#" + id));
  }
  terms.append(group);
}
for (const picker of [lessons,terms]) {
  picker.addEventListener("change", () => {
    const url = picker.value;
    if (!url) return;
    if (picker === terms) picker.selectedIndex = 0;
    if (url === location.hash) followFragment();
    else location.href = url;
  });
}

for (const panel of document.querySelectorAll("article details")) {
  const heading = panel.querySelector("summary");
  const close = document.createElement("button");
  close.type = "button";
  close.className = "fold-close";
  close.textContent = chinese ? "收起本节 ↑" : "Collapse section ↑";
  close.addEventListener("click", () => {
    panel.open = false;
    heading.focus({preventScroll:true});
    panel.scrollIntoView({block:"nearest", behavior:"instant"});
  });
  panel.append(close);
}
for (const note of document.querySelectorAll("article .step-note")) {
  const label = document.createElement("span");
  label.className = "note-label";
  label.textContent = chinese ? "步骤说明" : "Step note";
  note.prepend(label);
}

function labelMode() {
  const on = document.body.classList.contains("expanded");
  const label = chinese ? (on ? "隐藏步骤说明" : "显示步骤说明") : on ? "Hide step notes" : "Show step notes";
  mode.textContent = narrow.matches ? (chinese ? (on ? "隐藏说明" : "显示说明") : on ? "Notes on" : "Notes off") : label;
  mode.setAttribute("aria-label", label);
  mode.setAttribute("aria-pressed", String(on));
}
try {
  document.body.classList.toggle("expanded", sessionStorage.getItem("hqc-notes") === "on");
} catch {}
labelMode();
narrow.addEventListener("change", labelMode);
mode.addEventListener("click", () => {
  const boundary = narrow.matches ? sidebar.getBoundingClientRect().bottom : 0;
  const anchor = [...document.querySelectorAll("article h3,article h4,article h5,article .lead,article table")]
    .find(el => el.getBoundingClientRect().top >= boundary);
  const y = anchor?.getBoundingClientRect().top;
  const expanded = document.body.classList.toggle("expanded");
  try { sessionStorage.setItem("hqc-notes", expanded ? "on" : "off"); } catch {}
  labelMode();
  if (anchor) window.scrollBy({top:anchor.getBoundingClientRect().top-y,behavior:"instant"});
});

const topics = [...sidebar.querySelectorAll('a[href^="#"]:not(.part)')].map(link => ({
  link, target:document.getElementById(link.hash.slice(1))
}));
let active;
function updateChapter() {
  const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const next = end ? topics.at(-1) : topics.findLast(({target}) => target.getBoundingClientRect().top <= 95);
  lessons.value = next?.link.hash || "#top";
  if (active === next) return;
  active?.link.removeAttribute("aria-current");
  active = next;
  if (!active) { sidebar.scrollTop = 0; return; }
  active.link.setAttribute("aria-current","location");
  if (narrow.matches) return;
  const item = active.link.getBoundingClientRect();
  const box = sidebar.getBoundingClientRect();
  if (item.top < box.top) sidebar.scrollTop += item.top - box.top - 10;
  if (item.bottom > box.bottom) sidebar.scrollTop += item.bottom - box.bottom + 10;
}
followFragment();
updateChapter();
window.addEventListener("scroll", updateChapter, {passive:true});
window.addEventListener("resize", updateChapter);

} else {
  followFragment();
}
