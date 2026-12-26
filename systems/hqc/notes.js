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
const definitions = {
  "foundations.html": {
    "hamming-weight": "Hamming weight",
    "hamming-distance": "Hamming distance",
    "binary-xor": "Binary addition (XOR)",
    "code": "Code and codeword",
    "def-2-2-1": "Linear code and codeword",
    "def-2-2-2": "Generator matrix",
    "dual-code": "Dual code",
    "def-2-2-3": "Parity-check matrix",
    "def-2-2-4": "Syndrome",
    "def-2-2-5": "Minimum distance",
    "unique-radius": "Unique decoding radius",
    "cyclic-ring": "Binary cyclic ring",
    "cyclic-shift": "Cyclic shift",
    "convolution": "Cyclic convolution",
    "circulant": "Circulant matrix",
    "sparse": "Sparse word",
    "pack": "Bit packing",
    "fixed-weight": "Fixed-weight words",
    "prefix": "Prefix projection",
    "spec-truncate": "Truncation",
    "def-2-2-6": "Quasi-cyclic codes",
    "def-2-2-7": "Systematic quasi-cyclic codes"
  },
  "rs.html": {
    "def-3-5-1": "Concatenated codes",
    "def-3-5-2": "Reed–Solomon codes",
    "error-locator": "Error locator polynomial",
    "error-evaluator": "Error evaluator polynomial"
  },
  "rm.html": {
    "def-3-5-3": "Reed–Muller codes",
    "walsh": "Walsh–Hadamard transform"
  },
  "security.html": {
    "uniform-law": "Uniform distribution",
    "def-2-3-1": "SD distribution",
    "def-2-3-2": "Computational SD problem",
    "def-2-3-3": "DSD problem",
    "def-2-3-4": "B-QCSD distribution",
    "qc-search": "Computational QCSD",
    "def-2-3-5": "B-DQCSD problem",
    "bit-parity": "Parity",
    "spec-parity-spaces": "Parity-restricted spaces",
    "def-2-3-6": "2-QCSD-P distribution",
    "def-2-3-7": "2-DQCSD-P problem",
    "def-2-3-8": "3-QCSD-PT distribution",
    "def-2-3-9": "3-DQCSD-PT problem",
    "def-2-4-1": "PKE under chosen-plaintext attack",
    "def-2-4-2": "KEM under adaptive chosen-ciphertext attack",
    "hypergeom": "Hypergeometric distribution",
    "def-6-1-1": "Independent coordinates",
    "def-6-1-2": "Correlated hypergeometric model",
    "def-6-2-1": "δ-correct public-key encryption",
    "def-6-2-2": "δ-correct key encapsulation"
  },
  "encryption.html": {
    "pke-definition": "Public-key encryption"
  },
  "kem.html": {
    "kem-definition": "Key encapsulation mechanism"
  }
};

function followFragment() {
  const id = location.hash.slice(1);
  if (!id) return;
  const target = document.getElementById(id);
  if (!target) {
    const page = Object.keys(destinations).find(file => destinations[file].includes(id) || Object.hasOwn(definitions[file], id));
    if (page) location.replace(page + location.hash);
    else if (!sidebar) location.replace("foundations.html" + location.hash);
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
const currentFile = location.pathname.split("/").pop() || "index.html";
const lessons = document.getElementById("lesson-picker");
const terms = document.getElementById("term-picker");
const mode = document.getElementById("note-mode");
const narrow = matchMedia("(max-width:800px)");

for (const link of sidebar.querySelectorAll("a")) {
  const label = link.classList.contains("topic") ? "↳ " + link.textContent : link.textContent;
  lessons.add(new Option(label, link.getAttribute("href")));
}
for (const link of pages) {
  const file = link.hasAttribute("aria-current") ? currentFile : link.getAttribute("href");
  const group = document.createElement("optgroup");
  group.label = link.textContent;
  for (const [id,name] of Object.entries(definitions[file])) {
    group.append(new Option(name, (file === currentFile ? "" : file) + "#" + id));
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
  close.textContent = "Collapse section ↑";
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
  label.textContent = "Step note";
  note.prepend(label);
}

function labelMode() {
  const on = document.body.classList.contains("expanded");
  const label = on ? "Hide step notes" : "Show step notes";
  mode.textContent = narrow.matches ? (on ? "Notes on" : "Notes off") : label;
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
