"use strict";

renderMathInElement(document.querySelector("main"), {
  delimiters: [
    {left: "\\(", right: "\\)", display: false},
    {left: "\\[", right: "\\]", display: true},
  ],
  throwOnError: true,
});

// Keep existing links to calculations useful even when the note starts closed.
function revealNote() {
  const target = document.getElementById(location.hash.slice(1));
  const note = target?.closest("details");
  if (note && !note.open) {
    note.open = true;
    target.scrollIntoView({behavior: "instant"});
  }
}
revealNote();
window.addEventListener("hashchange", revealNote);

// Follow the reading position, including when a chapter is opened via a deep link.
const chapters = [...document.querySelectorAll("nav a")].map(link => ({
  link,
  target: document.querySelector(link.hash),
}));
const sidebar = document.querySelector("nav");
let activeChapter;
function updateChapter() {
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const current = atEnd ? chapters.at(-1) : chapters.findLast(
    ({target}) => target.getBoundingClientRect().top <= 64
  );
  if (!current || current === activeChapter) return;
  activeChapter?.link.removeAttribute("aria-current");
  current.link.setAttribute("aria-current", "location");
  activeChapter = current;
  // Keep the selected link visible on short screens without moving the page.
  const item = current.link.getBoundingClientRect();
  const box = sidebar.getBoundingClientRect();
  if (item.top < box.top) sidebar.scrollTop += item.top - box.top - 10;
  if (item.bottom > box.bottom) sidebar.scrollTop += item.bottom - box.bottom + 10;
}
updateChapter();
window.addEventListener("scroll", updateChapter, {passive: true});
window.addEventListener("resize", updateChapter);
