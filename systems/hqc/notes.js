"use strict";

renderMathInElement(document.querySelector("main"), {
  delimiters: [
    {left: "\\(", right: "\\)", display: false},
    {left: "\\[", right: "\\]", display: true},
  ],
  throwOnError: true,
});

const parameters = document.querySelector("#parameters");
function revealParameters() {
  if (location.hash === "#parameters") parameters.open = true;
}
revealParameters();
window.addEventListener("hashchange", revealParameters);
