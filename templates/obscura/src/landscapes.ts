// Coordinates use a 1200 × 800 negative. A seeded noise table keeps crops
// aligned between the contact sheet, carousel and enlarged print.
export const works = [
  {
    name: "Last Light",
    place: "Patagonia, Chile",
    year: 2025,
    alt: "Peach light on a jagged snow ridge mirrored in a still lake",
    sky: ["#81728b", "#f9ad91", "#ffdbad"],
    base: "#252432",
  },
  {
    name: "Soft Divide",
    place: "Sossusvlei, Namibia",
    year: 2024,
    alt: "Ochre dunes in raking sunlight beneath a pale blue sky",
    sky: ["#57758a", "#d2c9b7", "#f6dab7"],
    base: "#8c3920",
  },
  {
    name: "After Blue",
    place: "Lofoten, Norway",
    year: 2024,
    alt: "Stars suspended above blue mountains and an icy fjord",
    sky: ["#080e22", "#245277", "#ed9980"],
    base: "#0e1929",
  },
  {
    name: "Still Water",
    place: "Algarve, Portugal",
    year: 2023,
    alt: "A golden sun above sea stacks and a path of light across the ocean",
    sky: ["#bd6251", "#ffa354", "#ffd990"],
    base: "#602d30",
  },
  {
    name: "White Silence",
    place: "Valais, Switzerland",
    year: 2022,
    alt: "Monochrome study of snow fields and sheer alpine rock",
    sky: ["#73767b", "#cccdd0", "#f5f4ef"],
    base: "#28292b",
  },
  {
    name: "Low Cloud",
    place: "Olympic Peninsula, USA",
    year: 2022,
    alt: "Dark firs on receding slopes in a bank of silver mist",
    sky: ["#819793", "#c9d3c7", "#f6edda"],
    base: "#122828",
  },
];

function randomSource(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const random = randomSource(19);
const table = Float32Array.from({ length: 65536 }, () => random() - 0.5);
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (n: number) => n * n * (3 - 2 * n);
function noise(x: number, y: number) {
  const i = Math.floor(x),
    j = Math.floor(y),
    a = (i + j * 371) & 65535;
  const u = smooth(x - i),
    v = smooth(y - j);
  return (
    (table[a] * (1 - u) + table[(a + 1) & 65535] * u) * (1 - v) +
    (table[(a + 371) & 65535] * (1 - u) + table[(a + 372) & 65535] * u) * v
  );
}
function fbm(x: number, y: number, layers = 6) {
  let n = 0,
    amp = 1;
  for (let k = 0; k < layers; k++) {
    n += amp * noise(x, y);
    const t = x * 1.87 - y * 0.86;
    y = x * 0.86 + y * 1.87;
    x = t;
    amp *= 0.51;
  }
  return n;
}
type Brush = CanvasRenderingContext2D;
function sky(c: Brush, id: number, rand: () => number) {
  const g = c.createLinearGradient(0, 0, 0, 510);
  works[id].sky.forEach((colour, i) => g.addColorStop([0, 0.68, 1][i], colour));
  c.fillStyle = g;
  c.fillRect(0, 0, 1200, 800);
  const veil = c.createImageData(600, 300);
  for (let y = 0; y < 300; y++)
    for (let x = 0; x < 600; x++) {
      const a = (x + 600 * y) * 4;
      const haze = fbm(
        x / 136 + id * 39,
        (y + x * 0.065) / 22 + noise(x / 100, y / 80),
      );
      const amount = clamp((haze + 0.14) * 1.5);
      const shade = id === 0 ? clamp((y - 58 + haze * 28) / 62) : 1;
      veil.data[a] = 118 + 137 * shade;
      veil.data[a + 1] = 91 + 115 * shade;
      veil.data[a + 2] = 112 + 67 * shade;
      veil.data[a + 3] = amount * (id === 0 ? 154 : id === 5 ? 120 : 52);
    }
  const cloud = document.createElement("canvas");
  cloud.width = 600;
  cloud.height = 300;
  cloud.getContext("2d")?.putImageData(veil, 0, 0);
  c.drawImage(cloud, 0, 0, 1200, 600);
  if (id === 2)
    for (let i = 0; i < 1600; i++) {
      c.fillStyle = "rgba(240,250,255," + rand() * 0.8 + ")";
      c.fillRect(rand() * 1200, rand() * 340, rand() * 1.8, 1.3);
    }
  if (id === 3) {
    c.fillStyle = "#fff6bf";
    c.shadowColor = "#ffef9c";
    c.shadowBlur = 80;
    c.beginPath();
    c.arc(760, 348, 49, 0, Math.PI * 2);
    c.fill();
    c.shadowBlur = 0;
  }
}

// Project successive cross-sections of a rough surface. Adjacent heights
// provide slope normals for light, exposed rock and snow accumulation.
function* peaks(c: Brush, id: number) {
  const w = c.canvas.width,
    h = c.canvas.height;
  const pixels = c.getImageData(0, 0, w, h),
    data = pixels.data;
  const grey = id === 4,
    night = id === 2;
  const sun = grey
    ? [252, 251, 247]
    : night
      ? [113, 154, 191]
      : [255, 175, 129];
  const shade = grey
    ? [152, 155, 160]
    : night
      ? [56, 85, 124]
      : [115, 104, 131];
  const prior = new Float32Array(w).fill(840);
  const scale = w / 1200;
  const step = 1.4 / scale;
  let checkpoint = performance.now();
  for (let z = -290; z < 215; z += step) {
    if (performance.now() - checkpoint > 10) {
      yield;
      checkpoint = performance.now();
    }
    let left = 600;
    for (let i = 0; i < w; i++) {
      const x = i / scale;
      const ridge = 45 * Math.sin(x * 0.016) + noise(x / 105, id) * 83;
      const cross = Math.abs(z - ridge);
      const summit = grey
        ? Math.max(
            25,
            344 - Math.abs(x - 489) * 0.67,
            215 - Math.abs(x - 945) * 0.49,
          )
        : night
          ? Math.max(
              0,
              285 - Math.abs(x - 173) * 0.7,
              190 - Math.abs(x - 337) * 0.51,
              323 - Math.abs(x - 941) * 0.62,
            )
          : Math.max(
              0,
              355 - Math.abs(x - 682) * 0.91,
              287 - Math.abs(x - 492) * 1.12,
              245 - Math.abs(x - 862) * 0.88,
              215 - Math.abs(x - 310) * 1.03,
            );
      const n = fbm(x / 95 + id * 16, z / 107, 7);
      const flutes = Math.abs(fbm((x + z * 0.46) / 38, z / 115, 5));
      const y =
        468 -
        (grey ? 1.09 : night ? 0.72 : 1) * summit +
        cross * 1.18 +
        82 * n -
        40 * flutes;
      const dx = (y - left) * scale,
        dz = (y - prior[i]) / step;
      left = y;
      const end = Math.min(h, Math.ceil(prior[i] * scale));
      prior[i] = y;
      if (dz >= 0) continue;
      const light = clamp(
        ((0.32 - dx * 0.84 + dz * 0.32) / Math.sqrt(1 + dx * dx + dz * dz)) *
          1.9,
      );
      const snow = clamp(
        (grey ? 460 : 345) -
          y +
          70 * n +
          45 * noise(x / 12, z / 22) -
          47 * Math.abs(dx) +
          dz * 32,
      );
      const lit = light * clamp((395 - y) / 140 + noise(x / 140, z / 160));
      const mist = clamp((y - 350) / 200) * 0.44;
      for (let k = 0; k < 3; k++) {
        const dark = grey ? 22 : night ? [7, 15, 34][k] : [33, 28, 46][k];
        const tone =
          dark +
          (shade[k] - dark) * (0.08 + snow * 0.84) +
          lit *
            ((sun[k] - shade[k]) * snow +
              (sun[k] - dark) * (0.52 - 0.43 * snow));
        const value = tone * (1 - mist) + mist * shade[k];
        for (let j = Math.max(0, Math.floor(y * scale)); j < end; j++)
          data[(j * w + i) * 4 + k] = value;
      }
    }
  }
  c.putImageData(pixels, 0, 0);
}
function slopes(c: Brush, id: number, rand: () => number) {
  const forest = id === 5;
  const layers = forest ? 7 : 4;
  for (let l = 0; l < layers; l++) {
    const colour = forest
      ? [
          "#9fae9e",
          "#79908a",
          "#526f69",
          "#365550",
          "#23433f",
          "#132f2e",
          "#081e1e",
        ][l]
      : id === 2
        ? ["#263a53", "#1f3147", "#122236", "#071425"][l]
        : ["#705769", "#493e54", "#2b293d", "#151725"][l];
    c.fillStyle = colour;
    const base = forest ? 255 + l * 97 : 466 + l * 32;
    for (let x = 0; x < 1200; x++) {
      const side = l % 2 ? 1200 - x : x;
      const y =
        base +
        (forest ? 160 : 70) * Math.sin(side / 385 - 1) +
        (forest ? 105 : 42) * fbm(x / 260, l * 14 + id);
      c.fillRect(x, y, 2, 810 - y);
      if ((forest || l > 1) && rand() < 0.52) {
        const height =
          (0.3 + rand() * 0.7) * (forest ? 3 + Math.pow(1.85, l) : 6);
        c.fillRect(x, y - height, 0.9, height + 1);
        for (let j = 1; j < height; j += 1.6) {
          const b = j * (0.03 + 0.12 * rand());
          c.fillRect(x - b, y - height + j, 2 * b, 3);
        }
      }
    }
    if (forest) {
      const fog = c.createLinearGradient(0, base - 70, 0, base + 114);
      fog.addColorStop(0, "#f5efde00");
      fog.addColorStop(1, "#f5efded9");
      c.fillStyle = fog;
      c.fillRect(0, 0, 1200, 800);
    }
  }
}
function lake(c: Brush, rand: () => number) {
  const s = c.canvas.width / 1200;
  const line = Math.round(555 * s);
  // Reflect rows within a single buffer. Drawing the canvas onto itself
  // per scanline would copy the entire backing store for every ripple.
  const { width, height } = c.canvas;
  const image = c.getImageData(0, 0, width, height);
  const pixels = new Uint32Array(image.data.buffer);
  for (let i = line; i < height; i++) {
    const d = i - line;
    const shift = Math.round((rand() - 0.5) * d * 0.065);
    const row = (line - 1 - Math.floor(d * 0.94)) * width;
    for (let x = 0; x < width; x++)
      pixels[i * width + x] =
        pixels[row + Math.max(0, Math.min(width - 1, x + shift))];
  }
  c.putImageData(image, 0, 0);
  c.fillStyle = "#251f3940";
  c.fillRect(0, 555, 1200, 245);
  for (let i = 0; i < 2800; i++) {
    c.fillStyle = rand() < 0.5 ? "#ffdab51a" : "#10101c44";
    c.fillRect(rand() * 1200, 555 + rand() * 245, rand() * 40, 0.75);
  }
}
function dunes(c: Brush) {
  for (let i = 0; i < 7; i++) {
    const base = 285 + i * 86;
    const sign = i % 2 ? -1 : 1;
    const top = 230 + ((i * 463) % 770);
    for (const shadow of [false, true]) {
      c.beginPath();
      c.moveTo(0, 810);
      for (let x = 0; x <= 1200; x++) {
        const d = (x - top) * sign;
        const crest =
          base +
          Math.abs(d) * 0.29 +
          33 * Math.sin(d / 151) +
          9 * fbm(x / 240, i);
        const edge = d * 0.78 + 30 * Math.sin(x / 127);
        c.lineTo(x, crest + (shadow ? Math.max(0, edge) : 0));
      }
      c.lineTo(1200, 810);
      const g = c.createLinearGradient(top, base, top + sign * 55, base + 225);
      g.addColorStop(0, "#ffbd64");
      g.addColorStop(0.5, "#df6828");
      g.addColorStop(1, "#852918");
      c.fillStyle = shadow
        ? [
            "#c47e59",
            "#b56a43",
            "#a6522a",
            "#913819",
            "#782315",
            "#5a1915",
            "#39131a",
          ][i]
        : g;
      c.fill();
    }
  }
}
function coast(c: Brush, rand: () => number) {
  c.fillStyle = "#bc6150";
  c.fillRect(0, 457, 1200, 343);
  for (let i = 0; i < 31000; i++) {
    const x = rand() * 1200,
      y = rand() * 343;
    c.fillStyle =
      Math.abs(x - 760) < rand() * (48 + y * 0.45)
        ? "#ffed9d"
        : rand() < 0.5
          ? "#ffb263"
          : "#612c3b";
    c.globalAlpha = rand() * 0.84;
    c.fillRect(x, 457 + y, 4 + rand() * y * 0.18, 1 + y * 0.005);
  }
  c.globalAlpha = 1;
  for (const [centre, width, base, height] of [
    [920, 90, 483, 104],
    [1040, 41, 494, 64],
    [292, 167, 581, 277],
    [529, 53, 608, 133],
  ]) {
    for (let x = -width; x < width; x++) {
      const t = x / width;
      const h =
        height * (1 - Math.abs(t) ** 4) * (0.83 + 0.38 * fbm(x / 45, base));
      c.fillStyle = base < 500 ? "#894042" : "#321927";
      c.fillRect(centre + x, base - h, 2, h);
      c.fillStyle = "#411f3250";
      for (let d = 0; d < h; d += 3)
        c.fillRect(centre + x + rand() * d * 0.24, base + d, 4, 1.5);
    }
  }
}
function* negative(id: number, width: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.round((width * 2) / 3);
  const c = canvas.getContext("2d", { willReadFrequently: true });
  if (!c) return;
  const rand = randomSource(id + 2);
  c.scale(width / 1200, width / 1200);
  sky(c, id, rand);
  yield;
  if (id === 1) dunes(c);
  else if (id === 3) coast(c, rand);
  else if (id === 5) slopes(c, id, rand);
  else {
    yield* peaks(c, id);
    if (id === 4) {
      const fog = c.createLinearGradient(0, 405, 0, 600);
      fog.addColorStop(0, "#ebebe900");
      fog.addColorStop(1, "#ebebe9");
      c.fillStyle = fog;
      c.fillRect(0, 400, 1200, 400);
      for (let x = 0; x < 1200; x++) {
        const crest = 475 + x * 0.24 + 55 * fbm(x / 210, 4);
        c.fillStyle = "#a5a6a6";
        c.fillRect(x, crest, 2, 800 - crest);
        const bank = 750 - x * 0.25 + 46 * fbm(x / 140, 1);
        c.fillStyle = "#303032";
        c.fillRect(x, bank, 2, 800 - bank);
      }
    } else {
      slopes(c, id, rand);
      lake(c, rand);
    }
  }
  yield;
  const image = c.getImageData(0, 0, width, canvas.height);
  for (let j = 0; j < canvas.height; j++)
    for (let i = 0; i < width; i++) {
      const a = (i + j * width) * 4;
      const grain = (rand() + rand() - 1) * 18;
      const factor =
        1.05 - 0.43 * ((i / width - 0.5) ** 2 + (j / canvas.height - 0.5) ** 2);
      for (let k = 0; k < 3; k++)
        image.data[a + k] = image.data[a + k] * factor + grain;
    }
  c.putImageData(image, 0, 0);
  return canvas;
}

export function expose(id: number, width: number) {
  return negative(id, width);
}
