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
  props: ['bridge_arch_v5', 'prop_loudspeaker_v5', 'prop_sampan_v5'],
  tiles: ['grass', 'flagstone', 'dirt', 'stone_terrace_wall'].map((k) => 'tile_' + k + '_v5'),
  crops: ['rice_sway_v5', 'sugarcane_sway_v5'],
  sprites:
    'villager_farmer villager_woman villager_carrier villager_youth villager_builder water_buffalo hand_tractor'
      .split(' ')
      .map((k) => k + '_s64'),
};
const additions = {
  animals: ['animal_cat_s32', 'animal_chicken_s32', 'animal_duck_s32', 'animal_extras_s32'],
  buildings: ['reservoir_dam_wide_t1', 'reservoir_dam_wide_t2', 'reservoir_dam_wide_t3'],
  crops: ['corn_sway_v6'],
  foliage: ['foliage_pack_v6'],
  props: ['bridge_ramps_v6', 'river_rocks_v6', 'village_props_v6'],
  sprites: [
    'villager_child_boy_s64',
    'villager_child_girl_s64',
    'villager_crew_s64',
    'villager_doctor_s64',
    'villager_teacher_s64',
  ],
  terrain: ['karst_foothill_belt_v6', 'karst_gorge_left_v6', 'karst_gorge_right_v6', 'karst_peak_3_v6'],
  village: [
    'house_bamboo_yard_v6',
    'house_brick_porch_v6',
    'house_earth_courtyard_v6',
    'house_stilt_slope_v6',
    'house_timber_loft_v6',
    'tree_camphor_v6',
  ],
};
const v7 = {
  sprites: ['farmer_work_hoe', 'woman_work_farm', 'builder_work_site', 'villager_idle_gather',
    'herdboy_grazing', 'red_guard', 'water_buffalo_pasture', 'buffalo_plow_team',
    'hand_tractor_trailer'].map(k => k + '_s64'),
  animals: ['animal_dog_v7_s48'],
  buildings: ['canal_distribution_basin_v7', 'cattle_shed_v7'],
  props: ['era_political_festival_v7'],
};
const v8 = {
  sprites: [
    'buffalo_plow_team_v8_s64',
    'carrier_work_v8_s64',
    'villager_winter_male_s64',
    'villager_winter_female_s64',
    'villager_rain_cape_s64',
    'villager_zhiqing_s64',
    'villager_mourning_s64',
  ],
  props: ['drying_mats_v8', 'power_pole_v8', 'era_noticeboards_v8'],
};
const v9 = {
  props: ['festival_night_props_v9'],
  sprites: ['festival_crowd_v9_s64'],
};
const v11 = {
  props: ['era_noticeboards_v11', 'plaza_landmarks_v11', 'village_details_v11'],
  nature: ['tree_pomelo_v11', 'tree_banana_v11', 'tree_osmanthus_v11', 'tree_pine_v11',
    'tree_willow_v11', 'foliage_seasonal_v11', 'karst_rocks_v11'],
  village: ['house_lshape_yard_v11', 'house_pepper_loft_v11', 'house_horsehead_v11',
    'house_garden_cottage_v11', 'house_creek_timber_v11'],
  sprites: ['villager_elder_s64'],
};
const v12 = {
  animals: ['animal_pig_v12_s48'],
  nature: [
    'plants_variants_v12',
    'tree_bamboo_dense_v12',
    'tree_banana_winter_v12',
    'tree_chinaberry_v12',
    'tree_osmanthus_green_v12',
    'tree_pomelo_spring_v12',
    'tree_pomelo_summer_v12',
    'tree_pomelo_winter_v12',
    'tree_tung_spring_v12',
    'tree_tung_winter_v12',
    'tree_willow_autumn_v12',
    'tree_willow_winter_v12',
  ],
  props: [
    'bamboo_raft_boatman_v12',
    'drying_racks_split_v12',
    'event_plaza_props_v12',
    'pigsty_pen_v12',
  ],
  sprites: [
    'harvest_busy_v12_s64',
    'pigkeeper_work_v12_s64',
    'villager_auntie_s64',
    'villager_cadre_s64',
    'villager_grandma_s64',
    'villager_idle_poses_v12_s64',
    'villager_mourning_v12_s64',
    'villager_pigkeeper_s64',
    'villager_youngman_s64',
  ],
};
const v13 = {
  sprites: ['villager_idle_missing_v13_s64','hand_tractor_v13_s64','hand_tractor_trailer_v13_s64'],
  props: ['bridge_wide_v13','event_plaza_props_v13','drying_mats_large_v13'],
};
const v14 = {
  terrain: [
    'slope_team2_v14',
    'terrace_lv1_earth_v14',
    'terrace_lv3_stone_v14',
    'forestry_slope_v14',
  ],
  sprites: [
    'villager_cadre_winter_s64',
    'villager_elder_winter_s64',
    'villager_grandma_winter_s64',
    'villager_youth_winter_s64',
    'villager_child_boy_winter_s64',
    'villager_child_girl_winter_s64',
    'villager_pigkeeper_winter_s64',
    'villager_youngman_winter_s64',
    'villager_auntie_winter_s64',
    'villager_idle_winter_v14_s64',
    'villager_work_missing_v14_s64',
    'villager_winter_work_extra_v14_s64',
  ],
};
const v15 = {
  sprites: [
    'villager_rain_woman_s64',
    'villager_rain_carrier_s64',
    'villager_rain_cadre_s64',
    'villager_rain_doctor_s64',
    'villager_idle_rain_v15_s64',
    'villager_rain_work_v15_s64',
    'villager_work_garden_v15_s64',
    'villager_work_village_v15_s64',
  ],
  props: [
    'village_gardens_v15',
    'village_details_v15',
  ],
};
export const manifest = [
  { ver: 'pixel_v5', pack: groups }, { ver: 'pixel_v6', pack: additions },
  { ver: 'pixel_v7', pack: v7 }, { ver: 'pixel_v8', pack: v8 },
  { ver: 'pixel_v9', pack: v9 }, { ver: 'pixel_v11', pack: v11 },
  { ver: 'pixel_v12', pack: v12 }, { ver: 'pixel_v13', pack: v13 },
  { ver: 'pixel_v14', pack: v14 }, { ver: 'pixel_v15', pack: v15 },
].flatMap(({ ver, pack }) =>
  Object.entries(pack).flatMap(([dir, keys]) =>
    keys.map((key: string) => ({ key, url: '/assets/' + ver + '/' + dir + '/' + key + '.png' })),
  ),
);
export type Sizes = Record<string, { width: number; height: number }>;
export const art: Record<string, HTMLImageElement> = {};
let failed = 0, skipped = 0;
export function getIsoSpriteProgress() {
  const loaded = Object.keys(art).length;
  const total = manifest.length - skipped;
  return { loaded, failed, skipped, total, ready: loaded + failed === total };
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
              if (url.includes('/pixel_v8/') || url.includes('/pixel_v9/')) {
                skipped++;
                console.warn('可选村图未加载', url);
              } else {
                failed++;
                console.error('无法加载村图', url);
              }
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
  const img = art[key];
  if (!img) return;
  const w = img.width / cols,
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
