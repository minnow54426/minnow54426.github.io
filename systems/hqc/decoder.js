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
  return { nearest, distance: (bits.length - peak) / 2 };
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
  const { nearest, distance } = decode(bits);
  document.querySelector("#count").textContent = count + " / 384";
  document.querySelector("#byte").textContent = nearest.length > 1 ? "Tie" : "0x0" + nearest[0];
  document.querySelector("#verdict").textContent = nearest.length > 1
    ? "03 and 02 both differ in 96 positions. Neither is uniquely closest."
    : nearest[0] === 3
      ? "03 wins by " + (192 - 2 * count) + " bits. The decoder recovers the original byte."
      : "02 is only " + distance + " bits away. The outer code now has one byte to repair.";
}
slider.addEventListener("input", render);
render();
