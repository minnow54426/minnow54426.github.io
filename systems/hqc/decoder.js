"use strict";
const slider = document.querySelector("#noise");
const ctx = document.querySelector("canvas").getContext("2d");

function encode(byte, z) {
  let bit = byte >> 7;
  for (let v = byte & z; v; v >>= 1) bit ^= v & 1;
  return bit;
}

function decode(bits) {
  const scores = new Int16Array(128);
  bits.forEach((bit, i) => scores[i % 128] += 1 - 2 * bit);
  for (let stride = 1; stride < 128; stride *= 2) {
    for (let i = 0; i < 128; i++) {
      if (i & stride) continue;
      const p = scores[i], q = scores[i + stride];
      scores[i] = p + q;
      scores[i + stride] = p - q;
    }
  }
  const peak = Math.max(...scores.map(Math.abs));
  const nearest = [];
  scores.forEach((score, a) => {
    if (score === peak) nearest.push(a);
    if (-score === peak) nearest.push(a + 128);
  });
  return { nearest, scores, distance: (bits.length - peak) / 2 };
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
  const originalDistance = (bits.length - scores[3]) / 2;
  const otherDistance = (bits.length - scores[2]) / 2;
  document.querySelector("#verdict").textContent = nearest.length > 1
    ? `Tie at distance ${distance}. Both patterns are equally close. HQC’s tie rule picks ${winner}.`
    : nearest[0] === 3
      ? `Recovered ${winner}. Its pattern differs in ${originalDistance} bits, compared with ${otherDistance} for 0x02.`
      : `The decoder picks ${winner}. Its pattern differs in ${distance} bits, compared with ${originalDistance} for 0x03.`;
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
