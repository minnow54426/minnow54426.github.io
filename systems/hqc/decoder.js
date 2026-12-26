"use strict";
const slider = document.querySelector("#noise");
const ctx = document.querySelector("canvas").getContext("2d");

function encode(byte, z) {
  let bit = byte >> 7;
  for (let v = byte & z; v; v >>= 1) bit ^= v & 1;
  return bit;
}

function decode(bits) {
  const copies = bits.length / 128;
  let scores = new Int16Array(128);
  bits.forEach((bit, i) => scores[i % 128] += bit);
  for (let stage = 0; stage < 7; stage++) {
    const next = new Int16Array(128);
    for (let j = 0; j < 64; j++) {
      const p = scores[2*j], q = scores[2*j+1];
      next[j] = p + q;
      next[j+64] = p - q;
    }
    scores = next;
  }
  scores[0] -= 64 * copies;
  const peak = Math.max(...scores.map(Math.abs));
  const nearest = [];
  scores.forEach((score, a) => {
    if (-score === peak) nearest.push(a);
    if (score === peak) nearest.push(a + 128);
  });
  return { nearest, scores, distance: bits.length / 2 - peak };
}

function hex(byte) {
  return "0x" + byte.toString(16).padStart(2, "0").toUpperCase();
}

function render() {
  const count = Number(slider.value);
  const bits = [];
  ctx.clearRect(0, 0, 960, 360);
  for (let i = 0; i < 384; i++) {
    // 73 is coprime to 192. Permute the odd positions across all copies.
    const flip = i % 2 === 1 && ((i >> 1) * 73) % 192 < count;
    const bit = encode(3, i % 128) ^ Number(flip);
    bits.push(bit);
    ctx.fillStyle = flip ? "#bd4316" : bit ? "#1f5d3e" : "#ded2b9";
    ctx.fillRect(30 * (i % 32) + 3, 28 * Math.floor(i / 32) + 12 * Math.floor(i / 128) + 2, 24, 24);
  }
  const { nearest, distance, scores } = decode(bits);
  document.querySelector("#score3").textContent = scores[3];
  document.querySelector("#score2").textContent = scores[2];
  document.querySelector("#count").textContent = count + " / 384";
  // Scores were visited in ascending peak-index order (HQC v5.1 §3.5.3).
  const winner = hex(nearest[0]);
  document.querySelector("#byte").textContent = winner;
  const originalDistance = bits.length / 2 + scores[3];
  const otherDistance = bits.length / 2 + scores[2];
  document.querySelector("#verdict").textContent = nearest.length > 1
    ? (document.documentElement.lang === "zh-Hans" ? `平局。两种编码都相差 ${distance} 位，按 HQC 的规则选择 ${winner}。` : `Tie at distance ${distance}. Both patterns are equally close. HQC’s tie rule picks ${winner}.`)
    : nearest[0] === 3
      ? (document.documentElement.lang === "zh-Hans" ? `成功恢复 ${winner}。它的编码只相差 ${originalDistance} 位，而 0x02 的编码相差 ${otherDistance} 位。` : `Recovered ${winner}. Its pattern differs in ${originalDistance} bits, compared with ${otherDistance} for 0x02.`)
      : (document.documentElement.lang === "zh-Hans" ? `译码器选择 ${winner}。它的编码相差 ${distance} 位，而 0x03 的编码相差 ${originalDistance} 位。` : `The decoder picks ${winner}. Its pattern differs in ${distance} bits, compared with ${originalDistance} for 0x03.`);
  for (const button of presets) {
    button.setAttribute("aria-pressed", String(Number(button.dataset.flips) === count));
  }
}

const presets = document.querySelectorAll("[data-flips]");
for (const button of presets) {
  button.addEventListener("click", () => {
    slider.value = button.dataset.flips;
    render();
  });
}
slider.addEventListener("input", render);
render();

document.querySelector("[data-try-tie]")?.addEventListener("click", () => {
  slider.value = "96";
  render();
});
