const finishes = {
  Chalk: "#eae2d3",
  Clay: "#b36341",
  Oxblood: "#822b20",
  Moss: "#737045",
  Sand: "#c9a883",
  Ink: "#49423d",
  Walnut: "#75472d",
  Oak: "#b68652",
  Honey: "#be722d",
  Linen: "#e3d4b5",
  Espresso: "#50332b",
  Ash: "#aca598",
};
type Finish = keyof typeof finishes;
function piece(
  name: string,
  category: string,
  shape: string,
  material: string,
  size: string,
  price: number,
  background: string,
  notes: string,
  options: [Finish, number][],
  fresh = false,
) {
  return {
    name,
    category,
    shape,
    material,
    size,
    price,
    background,
    notes,
    fresh,
    variants: options.map(([finish, stock]) => ({
      finish,
      stock,
      colour: finishes[finish],
      id: name + " in " + finish,
    })),
  };
}
export const pieces = [
  piece(
    "Halo Vase",
    "Vases",
    "halo",
    "Stoneware",
    "26 × 29 cm",
    180,
    "#dbd2c5",
    "A hand-built loop with a narrow mouth for a single stem. Fine grains of sand give the matte glaze its flecked surface.",
    [
      ["Chalk", 4],
      ["Clay", 2],
      ["Ink", 0],
    ],
    true,
  ),
  piece(
    "Dome Table Lamp",
    "Lighting",
    "dome",
    "Lacquered steel",
    "32 × 36 cm",
    340,
    "#e3dcd1",
    "A deep lacquer finish curves over a warm white interior. The low shade casts a soft pool of light across a bedside table.",
    [
      ["Oxblood", 3],
      ["Moss", 4],
      ["Linen", 2],
    ],
  ),
  piece(
    "Plinth Bowl",
    "Tableware",
    "bowl",
    "Travertine",
    "34 × 16 cm",
    220,
    "#d3c5b4",
    "A broad dish balanced on a tapered foot, carved from a single block. For whole fruit or display. Wipe clean with a damp cloth.",
    [
      ["Sand", 5],
      ["Ash", 3],
    ],
  ),
  piece(
    "Flute Vessel",
    "Vases",
    "flute",
    "Turned timber",
    "18 × 28 cm",
    165,
    "#e0d9cd",
    "Deep vertical cuts follow the swell of the timber. Turned and finished by hand with plant oil, for dried stems only.",
    [
      ["Walnut", 4],
      ["Oak", 3],
    ],
    true,
  ),
  piece(
    "Lido Pitcher",
    "Tableware",
    "jug",
    "Blown glass",
    "19 × 24 cm",
    115,
    "#e1d9cb",
    "A generous loop handle and a fine pouring lip. Holds 1.4 litres. Hand wash in warm water.",
    [
      ["Moss", 3],
      ["Honey", 2],
    ],
  ),
  piece(
    "Fold Table Lamp",
    "Lighting",
    "fold",
    "Linen & oak",
    "38 × 42 cm",
    395,
    "#d6cab9",
    "A knife-pleated linen shade sits on a rounded oak base. A linen-wrapped cord carries an inline switch.",
    [
      ["Linen", 2],
      ["Sand", 4],
    ],
    true,
  ),
  piece(
    "Arc Sculpture",
    "Décor",
    "arch",
    "Stoneware",
    "29 × 22 cm",
    145,
    "#dfd6c9",
    "A pair of soft arches, joined and fired as one. Rest it on a stack of books or against a bright window.",
    [
      ["Clay", 3],
      ["Chalk", 5],
    ],
  ),
  piece(
    "Nest Cups",
    "Tableware",
    "cups",
    "Stoneware",
    "9 × 7 cm each",
    85,
    "#d5ccbf",
    "A set of three stacking cups with a satin finish. Each holds 220 mL and is dishwasher safe.",
    [
      ["Chalk", 6],
      ["Moss", 2],
    ],
  ),
  piece(
    "Hour Candleholder",
    "Décor",
    "hour",
    "Turned timber",
    "12 × 24 cm",
    90,
    "#ddd4c6",
    "Two opposing cones meet at a slim waist. A recessed metal socket takes a standard dinner candle.",
    [
      ["Espresso", 3],
      ["Oak", 5],
    ],
  ),
  piece(
    "Orbit Lamp",
    "Lighting",
    "orb",
    "Opal glass & steel",
    "24 × 34 cm",
    285,
    "#cbbdad",
    "A frosted sphere diffuses the light in every direction above a low lacquered base. Dimmable at the cord.",
    [
      ["Moss", 2],
      ["Oxblood", 1],
    ],
  ),
  piece(
    "Bud Vase",
    "Vases",
    "bud",
    "Porcelain",
    "15 × 18 cm",
    95,
    "#ded6cc",
    "A short neck tops a rounded body. The glazed interior holds water for a few fresh cuttings.",
    [
      ["Clay", 4],
      ["Linen", 5],
    ],
    true,
  ),
  piece(
    "Still Bookends",
    "Décor",
    "blocks",
    "Travertine",
    "14 × 18 cm each",
    195,
    "#d5c8b6",
    "Two quarter circles cut from porous stone. Felt feet protect the shelf beneath your books.",
    [
      ["Ash", 2],
      ["Sand", 0],
    ],
  ),
];
export type Product = (typeof pieces)[number];
export type Variant = Product["variants"][number];
export type Line = { product: Product; variant: Variant; qty: number };
export type Counts = Record<string, number>;
export function available(variant: Variant, sold: Counts) {
  return variant.stock - (sold[variant.id] ?? 0);
}

export function displayVariant(product: Product, sold: Counts) {
  return (
    product.variants.find((v) => available(v, sold) > 0) ?? product.variants[0]
  );
}
