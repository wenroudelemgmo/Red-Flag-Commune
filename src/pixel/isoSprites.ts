const groups = {
  buildings: [
    ...['hq_granary', 'clinic', 'industry', 'school', 'reservoir', 'militia'].flatMap((k) =>
      Array.from({ length: k === 'militia' ? 2 : 3 }, (_, i) => k + '_t' + (i + 1)),
    ),
    'construction_site_v5',
    'aqueduct_arch_v5',
  ],
  village:
    'house_clay house_brick house_courtyard house_stilt tree_bamboo tree_tung tree_banyan karst_peak_1 karst_peak_2'
      .split(' ')
      .map((k) => k + '_v5'),
  props: ['waterwheel_frames_v5', 'bridge_arch_v5', 'prop_loudspeaker_v5', 'prop_sampan_v5'],
  tiles: ['grass', 'flagstone', 'dirt', 'stone_terrace_wall'].map((k) => 'tile_' + k + '_v5'),
  crops: ['rice_sway_v5', 'sugarcane_sway_v5'],
  sprites:
    'villager_farmer villager_woman villager_carrier villager_youth villager_builder water_buffalo hand_tractor'
      .split(' ')
      .map((k) => k + '_s64'),
};
export const manifest = Object.entries(groups).flatMap(([dir, keys]) =>
  keys.map((key) => ({ key, url: '/assets/pixel_v5/' + dir + '/' + key + '.png' })),
);
export type Sizes = Record<string, { width: number; height: number }>;
export const art: Record<string, HTMLImageElement> = {};
let failed = 0;
export function getIsoSpriteProgress() {
  const loaded = Object.keys(art).length;
  return { loaded, failed, total: manifest.length, ready: loaded === manifest.length };
}
const pending = new Map<string, Promise<void>>();
export async function preloadIsoSprites(update: (s: ReturnType<typeof getIsoSpriteProgress>) => void) {
  await Promise.all(
    manifest.map(async ({ key, url }) => {
      if (!pending.has(key)) {
        const img = new Image();
        img.src = url;
        pending.set(
          key,
          img
            .decode()
            .then(() => {
              art[key] = img;
            })
            .catch(() => {
              failed++;
              console.error('无法加载村图', url);
            }),
        );
      }
      await pending.get(key);
      update(getIsoSpriteProgress());
    }),
  );
}
export function cell(
  c: CanvasRenderingContext2D,
  key: string,
  x: number,
  y: number,
  cols = 1,
  rows = 1,
  frame = 0,
  row = 0,
  flip = false,
  foot?: number,
) {
  const img = art[key],
    w = img.width / cols,
    h = img.height / rows;
  const left = Math.round(x - w / 2),
    top = Math.round(y - (foot ?? h));
  if (flip) {
    c.save();
    c.translate(left * 2 + w, 0);
    c.scale(-1, 1);
  }
  c.drawImage(img, w * frame, h * row, w, h, left, top, w, h);
  if (flip) c.restore();
}
