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
