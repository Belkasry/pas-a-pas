// Generates the still-life pictures once and saves them in public/illustrations.
//   OPENAI_KEY_FILE=/path/to/.env.openai npm run images            (missing ones only)
//   OPENAI_KEY_FILE=/path/to/.env.openai npm run images -- accueil (redo one)
import { existsSync, writeFileSync } from "node:fs";
import { loadKey } from "./keys.mjs";

const MODEL = process.env.OPENAI_IMAGE_MODEL ?? "gpt-image-2.6-sunburst";
const STYLE =
  "Minimalist gouache illustration, soft matte texture, very few objects, large calm empty areas, gentle evening light, cozy and quiet. " +
  "Strictly limited palette: pale mauve-grey, deep aubergine plum, marigold yellow as the single warm accent, a little muted sage. " +
  "No people, no feet, no body parts, no text, no letters, no logos, no border.";
const PICTURES = {
  accueil: "A corner of a living room at dusk: a rounded plum armchair, a low ottoman with two soft cushions, a pair of folded marigold knitted socks on the cushions, a steaming mug on a small side table, a window with a pale moon.",
  "phase-1": "A tidy stack of three soft cushions on a low sofa with a folded marigold knitted blanket on top, a glass of water beside it.",
  "phase-2": "A simple wooden chair near a plain wall, a marigold elastic resistance band looped loosely over the chair back, a few glass marbles and a folded cloth on the floor.",
  "phase-3": "A quiet hallway with a plain wall and a long narrow marigold rug leading to a half-open door with warm light, a pair of simple shoes waiting beside the door.",
  decor: "Only an empty plain interior wall, perfectly bare, filling the whole picture. A very soft diagonal patch of warm peach window light in the upper right. No floor, no furniture, no objects, no window. Very pale, low contrast.",
};

const key = loadKey("OPENAI_API_KEY", "OPENAI_KEY_FILE");
if (!key) {
  console.error("No key found. Set OPENAI_API_KEY or OPENAI_KEY_FILE.");
  process.exit(1);
}
const only = process.argv.slice(2);
const names = Object.keys(PICTURES).filter((n) => (only.length ? only.includes(n) : !existsSync(`public/illustrations/${n}.webp`)));

const results = await Promise.all(
  names.map(async (name) => {
    const r = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: MODEL, prompt: `${PICTURES[name]} ${STYLE}`, size: "1536x1024", quality: "high", output_format: "webp", output_compression: 85 }),
    });
    const j = await r.json();
    if (!r.ok) {
      console.error(name, r.status, j.error?.code ?? j.error?.type ?? "error", j.error?.param ?? "");
      return false;
    }
    writeFileSync(`public/illustrations/${name}.webp`, Buffer.from(j.data[0].b64_json, "base64"));
    console.log(name, "saved");
    return true;
  }),
);
if (results.includes(false)) process.exit(1);
