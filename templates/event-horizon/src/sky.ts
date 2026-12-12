// Repeatable star atlas and a striated, turbulent gas texture for both renderers.
function randomStream() {
  let seed = 7291;
  return () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
}
function surface(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("No drawing surface");
  return ctx;
}

function lattice() {
  const random = randomStream();
  const grid = Float32Array.from({ length: 65536 }, random);
  const at = (x: number, y: number) => grid[(x & 255) + 256 * (y & 255)];
  return (x: number, y: number) => {
    const i = Math.floor(x),
      j = Math.floor(y);
    let u = x - i,
      v = y - j;
    u *= u * (3 - 2 * u);
    v *= v * (3 - 2 * v);
    return (
      (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) +
      (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v
    );
  };
}
export function makeMaps() {
  const random = randomStream(),
    noise = lattice();
  const gas = surface(1024, 512),
    sky = surface(2048, 1024);
  const pixels = gas.createImageData(1024, 512);
  for (let y = 0; y < 512; y++)
    for (let x = 0; x < 1024; x++) {
      const u = x / 1024,
        v = y / 512;
      const w = v + 0.034 * noise(8 * u, 8 * v) + 0.009 * noise(32 * u, v * 24);
      const cloud =
        0.45 * noise(u * 8, w * 32) +
        0.28 * noise(32 * u, w * 96) +
        0.19 * noise(64 * u, w * 200) +
        0.08 * random();
      const k = (y * 1024 + x) * 4;
      pixels.data[k] = 255 * cloud;
      pixels.data[k + 1] = 255 * noise(8 * u, 128 * v);
      pixels.data[k + 2] = 255 * noise(16 * u, 256 * v);
      pixels.data[k + 3] = 255;
    }
  gas.putImageData(pixels, 0, 0);
  const space = sky.createImageData(2048, 1024);
  for (let y = 0; y < 1024; y++)
    for (let x = 0; x < 2048; x++) {
      const u = x / 150,
        v = y / 150;
      const dust =
        noise(u, v) * 0.45 +
        noise(u * 3, v * 3) * 0.26 +
        noise(u * 9, v * 9) * 0.15 +
        noise(u * 24, v * 24) * 0.09 +
        0.05 * random();
      const haze =
        Math.pow(dust, 4) *
        155 *
        Math.exp(-Math.abs(v - 3.5 + 0.34 * (u - 7) + noise(u, v)) * 0.84);
      const k = (y * 2048 + x) * 4;
      const grain = random() * 4;
      space.data[k] = 3 + grain + haze * 0.73;
      space.data[k + 1] = 5 + grain + haze * 0.87;
      space.data[k + 2] = 9 + grain + haze;
      space.data[k + 3] = 255;
    }
  sky.putImageData(space, 0, 0);
  for (let i = 0; i < 10800; i++) {
    const x = random() * 2048,
      y = random() * 1024,
      s = Math.pow(random(), 10);
    sky.fillStyle = random() < 0.23 ? "#fcc29a" : "#d8eaff";
    sky.globalAlpha = 0.2 + random() * 0.72;
    sky.fillRect(x, y, 0.65 + s * 1.2, 0.65 + s * 1.2);
    if (s > 0.965) {
      const g = sky.createRadialGradient(x, y, 0, x, y, 8);
      g.addColorStop(0, "#e6f6ff");
      g.addColorStop(0.18, "#b6ccff65");
      g.addColorStop(1, "#6a9bff00");
      sky.fillStyle = g;
      sky.fillRect(x - 8, y - 8, 16, 16);
      if (s > 0.994) {
        sky.fillStyle = "#edf6ff66";
        sky.fillRect(x - 6, y, 13, 1);
        sky.fillRect(x, y - 6, 1, 13);
      }
    }
  }
  return { sky: sky.canvas, gas: gas.canvas };
}

export type View = {
  x: number;
  y: number;
  radius: number;
  angle: number;
  tilt: number;
  phase: number;
  zoom: number;
  pan: number;
};
export type Maps = ReturnType<typeof makeMaps>;
