/** Assets shipped with the six-tier isometric map. This list deliberately excludes V3 flat art. */
type Group = 'buildings' | 'village' | 'sprites';
export type IsoAsset = Readonly<{ src: string; width: number; height: number; group: Group }>;
export interface IsoLoadProgress {
  loaded: number; failed: number; total: number; ready: boolean; failedKeys: readonly string[];
}
const specs: Record<Group, readonly (readonly [string, number, number])[]> = {
  buildings: [
    ['hq_granary_t1',160,120],['hq_granary_t2',168,128],['hq_granary_t3',176,136],
    ['reservoir_t1',144,104],['reservoir_t2',168,124],['reservoir_t3',176,132],
    ['school_t1',120,96],['school_t2',136,108],['school_t3',152,124],['aqueduct_arch',96,88],
    ['clinic_t1',116,92],['clinic_t2',132,104],['clinic_t3',148,116],['industry_t1',128,100],
    ['industry_t2',144,112],['industry_t3',160,124],['militia_t1',112,92],['militia_t2',136,112],
    ['construction_site',136,104],
  ],
  village: [
    ['house_clay_iso',104,84],['house_brick_iso',112,92],['house_courtyard_iso',128,100],['house_stilt_iso',104,96],
    ['karst_peak_1',180,190],['karst_peak_2',160,165],['tree_bamboo_iso',72,88],['tree_banyan_iso',96,92],
    ['prop_waterwheel',64,64],['prop_bridge_wood',96,64],['prop_sampan',56,36],['prop_loudspeaker',28,72],
  ],
  sprites: [
    ['villager_farmer_iso',384,96],['villager_woman_iso',384,96],['villager_carrier_iso',384,96],
    ['villager_builder_iso',384,96],['villager_youth_iso',384,96],['water_buffalo_iso',512,128],['hand_tractor_iso',256,96],
  ],
};
export const ISO_SPRITES: Readonly<Record<string,IsoAsset>> = Object.freeze(Object.fromEntries(
  (Object.keys(specs) as Group[]).flatMap(group=>specs[group].map(([key,width,height])=>[
    key,Object.freeze({src:'/assets/pixel/'+group+'/'+key+'.png',width,height,group}),
  ]))
));
export const ENTITY_SHEETS = {
  villager_farmer_iso:{width:48,height:48,frames:8,footY:40},
  villager_woman_iso:{width:48,height:48,frames:8,footY:40},
  villager_carrier_iso:{width:48,height:48,frames:8,footY:40},
  villager_builder_iso:{width:48,height:48,frames:8,footY:40},
  villager_youth_iso:{width:48,height:48,frames:8,footY:40},
  water_buffalo_iso:{width:64,height:64,frames:8,footY:52},
  hand_tractor_iso:{width:64,height:48,frames:4,footY:44},
} as const;
export type IsoActorKey = keyof typeof ENTITY_SHEETS;
const entries=Object.entries(ISO_SPRITES);
let bank=new Map<string,HTMLImageElement>(), pending:Promise<void>|undefined;
let state:IsoLoadProgress={loaded:0,failed:0,total:entries.length,ready:false,failedKeys:[]};
const subscribers=new Set<(p:IsoLoadProgress)=>void>();
const notify=(p:IsoLoadProgress)=>{state=p;for(const fn of subscribers)fn(p);};
export const getIsoSpriteProgress=()=>state;
export function subscribeIsoSprites(fn:(p:IsoLoadProgress)=>void){subscribers.add(fn);fn(state);return ()=>{subscribers.delete(fn);};}
export function preloadIsoSprites(onProgress?:(p:IsoLoadProgress)=>void):Promise<void>{
  const unsubscribe=onProgress?subscribeIsoSprites(onProgress):undefined;
  if (!pending) {
    if(typeof Image==='undefined'){unsubscribe?.();return Promise.resolve();} // Safe in headless campaign simulations.
    const stage=new Map<string,HTMLImageElement>(); const errors:string[]=[];
    pending=Promise.all(entries.map(([key,spec])=>new Promise<void>(resolve=>{
      const img=new Image(); let done=false;
      const settle=(ok:boolean)=>{
        if(done)return;done=true;clearTimeout(alarm);img.onload=null;img.onerror=null;
        if(ok)stage.set(key,img);else errors.push(key);
        notify({loaded:stage.size,failed:errors.length,total:entries.length,ready:false,failedKeys:[...errors]});resolve();
      };
      const alarm=setTimeout(()=>settle(false),12000);
      img.onload=()=>{const ok=img.naturalWidth===spec.width&&img.naturalHeight===spec.height;
        if(ok && typeof img.decode==='function')img.decode().then(()=>settle(true),()=>settle(false));else settle(ok);};
      img.onerror=()=>settle(false);img.src=spec.src;
    }))).then(()=>{
      // Publish the complete bank at once; a slow sheet cannot flicker in/out between two poses.
      bank=stage;notify({...state,ready:true});
    });
  }
  return unsubscribe?pending.finally(unsubscribe):pending;
}
/** Only substitute the same family (and, for animations, the same frame geometry).
 * Never substitute a school for a granary, or a person for missing livestock. */
export function getIsoSprite(key:string):HTMLImageElement|undefined{
  if(!state.ready)return undefined;
  const actual=bank.get(key);if(actual)return actual;
  const tier=/^(.+)_t([123])$/.exec(key);
  if(tier) for(let n=Number(tier[2])-1;n>0;n--){const prior=bank.get(tier[1]+'_t'+n);if(prior)return prior;}
  if(key.startsWith('villager_'))return bank.get('villager_farmer_iso')??bank.get('villager_woman_iso');
  if(key.startsWith('karst_peak_'))return bank.get(key.endsWith('1')?'karst_peak_2':'karst_peak_1');
  if(key.startsWith('house_'))return bank.get('house_clay_iso')??bank.get('house_brick_iso');
  return undefined;
}
