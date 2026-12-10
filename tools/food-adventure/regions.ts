import geometry from './map-shapes.json'

const regionRows = [
  ['heilongjiang', '黑龙江', 'Black Dragon River', '黑色巨龙之江', '冰雪与林海之间，从哈尔滨出发。', '黑龙盘绕在冰封河谷与雪林之间的幻想插画'],
  ['jilin', '吉林', 'Lucky Forest', '幸运之森', undefined, '巨树森林中的东北虎、梅花鹿、白鹤与人参田幻想插画'],
  ['liaoning', '辽宁', 'Distant Peace', '遥远的和平', undefined, '积雪的古城俯瞰起雾的海湾，灯船驶过，远处的巨龟浮在霞光下'],
  ['beijing', '北京', 'North Capital', '北境帝都', undefined, '金色双龙盘旋在天安门城楼与古都街巷上空的幻想插画'],
  ['tianjin', '天津', 'Heavenly Ford', '天国浅滩', undefined, '天国浅滩字样下的金色浮岛、游龙、帆船与天津之眼幻想插画'],
  ['hebei', '河北', 'River North', '江北大地', undefined, '晨雾中的群山、古城、石拱桥与金色田野相映的河北主题插画'],
  ['shanxi', '山西', 'Mountain West', '西山秘境', undefined, '晨光照进峡谷，木栈道连接悬崖上的古寺，洞中殿宇泛着蓝光'],
  ['inner-mongolia', '内蒙古', 'Inner Mongolia', '古老辽阔的内陆腹地', undefined, '极光下，飞龙掠过蒙古包、草原羊群与沙丘的幻想插画'],
  ['shanghai', '上海', 'Upper Sea', '海上之城'],
  ['jiangsu', '江苏', 'Waking River', '河流苏醒', undefined, '晨光中的瓜洲石桥、运粮船与跃出水面的鱼，岸边是热闹的早市'],
  ['zhejiang', '浙江', 'Winding Stream', '蜿蜒的溪流', undefined, '烟雨中的竹林和茶田环绕溪谷，廊桥横跨青碧的溪水，岸边有烧制青瓷的窑炉'],
  ['anhui', '安徽', 'Tranquil Emblem', '宁静的象征', undefined, '月光照亮雾中的徽派村落，白墙黛瓦与窗灯倒映在池水里'],
  ['fujian', '福建', 'Blessed Harbor', '受祝福的港湾', undefined, '福灯照亮天后宫和出海帆船，妈祖的身影浮现于云间的福建古港幻想插画'],
  ['jiangxi', '江西', 'River West', '大江之西', undefined, '晨光中的鹤群掠过湿地与石道，远处是雾中的群山'],
  ['shandong', '山东', 'Eastern Peaks', '峰东原', undefined, '日出映红泰山云海，苍松与石阶沿山脊伸向远处的古朴山门'],
  ['taiwan', '台湾', 'Terrace Bay', '高台的海湾', undefined, '飞鱼跃出海峡，金色光芒穿过悬在群山与海湾之间的玉璧'],
  ['henan', '河南', 'River South', '河滩以南', undefined, '白鬃龙马踏过黄河，远处是田野与古城的河南主题幻想插画'],
  ['hubei', '湖北', 'Northern Lakes', '湖畔北隅', undefined, '九凤展翅于黄鹤楼、江桥和金色稻田上空的湖北主题幻想插画'],
  ['hunan', '湖南', 'Southern Lakes', '南境之湖', undefined, '“湖南”题字下，山间瀑布、湖中船只、金色稻田与红辣椒相映的幻想插画'],
  ['guangdong', '广东', 'Wide East', '广阔东方的沃土', undefined, '金龙盘旋在广州塔、跨海大桥与港口上空的广东主题幻想插画'],
  ['guangxi', '广西', 'Wide West', '开阔的西边之境', undefined, '喀斯特峰林、瀑布、海湾帆船与荔枝相映的广西主题幻想插画'],
  ['hainan', '海南', 'Sea South', '大海的南边', undefined, '云雾缭绕的海岛山峰下，椰林和白沙滩沿着海湾展开，一头泛着蓝光的鲸游过珊瑚礁'],
  ['hong-kong', '香港', 'Perfumed Haven', '芬芳的港湾'],
  ['macau', '澳门', 'Bay Gate', '海湾之门'],
  ['chongqing', '重庆', 'Double Celebration', '双喜之城', undefined, '一红一金两只凤凰飞过重庆山城，江上两艘灯船挂着囍字的夜景插画'],
  ['sichuan', '四川', 'Four Circuits of Rivers', '四水环绕之地', undefined, '“四川”题字旁，大熊猫在竹林中嚼竹，山水与成都街巷间摆着火锅和川菜的幻想插画'],
  ['guizhou', '贵州', 'Prosperous Domain', '富贵之域', undefined, '题有“贵州·富贵之域”，描绘山间瀑布、村寨、金色稻田与酒坛的幻想插画'],
  ['yunnan', '云南', 'Cloud South', '云朵的南边', undefined, '云南字样下，云海雪山、孔雀、象群、鲜花与热带水果环绕楼阁的幻想插画'],
  ['tibet', '西藏', 'Western Treasure', '西方的宝藏', undefined, '雪山、山间佛像、藏式建筑与牦牛的幻想插画'],
  ['shaanxi', '陕西', 'Narrow Western Terra', '狭长的西地', undefined, '从陕北黄土高原望向关中长安古城，云雾绕过秦岭，汉江穿行于陕南山谷'],
  ['gansu', '甘肃', 'Sweet Serenity', '甘甜的静谧', undefined, '夕阳照亮雪山、戈壁关城和骆驼，葡萄园旁的水雾中浮现敦煌飞天'],
  ['qinghai', '青海', 'Turquoise Sea', '绿松石海洋', undefined, '极光、雪山和发光晶石环绕青海湖的幻想插画'],
  ['ningxia', '宁夏', 'Quiet Summer', '宁静的夏天', undefined, '沙丘与古塔映衬着湖畔亭台、荷花和游船的宁夏主题插画'],
  ['xinjiang', '新疆', 'New Vast Realm', '新的辽阔疆土', '从热腾腾的烤包子，到雪山脚下的湖泊。', '极光下的雪山、浮空古城与金色沙漠的幻想插画'],
] as const

type Artwork = {
  file: string
  orientation: 'portrait' | 'landscape'
  frame: { x: number; y: number; width: number; height: number }
}

const artwork = new Map<string, Artwork>([
  ['heilongjiang', { file: 'black-dragon-river.webp', orientation: 'portrait', frame: { x: 763, y: 10, width: 420, height: 620 } }],
  ['jilin', { file: 'lucky-forest.webp', orientation: 'landscape', frame: { x: 801, y: 156, width: 168, height: 138 } }],
  ['liaoning', { file: 'distant-peace.webp', orientation: 'landscape', frame: { x: 760, y: 236, width: 160, height: 120 } }],
  ['beijing', { file: 'north-capital.webp', orientation: 'landscape', frame: { x: 721, y: 312, width: 39, height: 41 } }],
  ['tianjin', { file: 'heavenly-ford.webp', orientation: 'landscape', frame: { x: 745, y: 328, width: 29, height: 42 } }],
  ['hebei', { file: 'river-north.webp', orientation: 'landscape', frame: { x: 603, y: 274, width: 220, height: 165 } }],
  ['shanxi', { file: 'mountain-west.webp', orientation: 'landscape', frame: { x: 583, y: 326, width: 192, height: 144 } }],
  ['inner-mongolia', { file: 'inner-mongolia.webp', orientation: 'landscape', frame: { x: 417, y: 23, width: 434, height: 391 } }],
  ['jiangsu', { file: 'waking-river.webp', orientation: 'landscape', frame: { x: 736, y: 432, width: 160, height: 120 } }],
  ['zhejiang', { file: 'winding-stream.webp', orientation: 'landscape', frame: { x: 787, y: 518, width: 120, height: 90 } }],
  ['anhui', { file: 'tranquil-emblem.webp', orientation: 'landscape', frame: { x: 704, y: 453, width: 152, height: 114 } }],
  ['fujian', { file: 'blessed-harbor.webp', orientation: 'landscape', frame: { x: 724, y: 583, width: 152, height: 114 } }],
  ['jiangxi', { file: 'river-west.webp', orientation: 'landscape', frame: { x: 668, y: 552, width: 208, height: 156 } }],
  ['shandong', { file: 'eastern-peaks.webp', orientation: 'landscape', frame: { x: 726, y: 373, width: 160, height: 120 } }],
  ['taiwan', { file: 'terrace-bay.webp', orientation: 'landscape', frame: { x: 802, y: 642, width: 164, height: 123 } }],
  ['henan', { file: 'river-south.webp', orientation: 'landscape', frame: { x: 646, y: 422, width: 148, height: 111 } }],
  ['hubei', { file: 'northern-lakes.webp', orientation: 'landscape', frame: { x: 512, y: 494, width: 420, height: 315 } }],
  ['hunan', { file: 'southern-lakes.webp', orientation: 'landscape', frame: { x: 579, y: 488, width: 292, height: 219 } }],
  ['guangdong', { file: 'wide-east.webp', orientation: 'landscape', frame: { x: 646, y: 661, width: 172, height: 129 } }],
  ['guangxi', { file: 'wide-west.webp', orientation: 'landscape', frame: { x: 542, y: 646, width: 160, height: 120 } }],
  ['hainan', { file: 'sea-south.webp', orientation: 'landscape', frame: { x: 636, y: 788, width: 68, height: 51 } }],
  ['chongqing', { file: 'double-celebration.webp', orientation: 'landscape', frame: { x: 550, y: 523, width: 176, height: 132 } }],
  ['sichuan', { file: 'four-circuits-of-rivers.webp', orientation: 'landscape', frame: { x: 246, y: 422, width: 524, height: 393 } }],
  ['guizhou', { file: 'prosperous-domain.webp', orientation: 'landscape', frame: { x: 448, y: 537, width: 248, height: 186 } }],
  ['yunnan', { file: 'cloud-south.webp', orientation: 'landscape', frame: { x: 272, y: 410, width: 314, height: 368 } }],
  ['tibet', { file: 'western-treasure.webp', orientation: 'landscape', frame: { x: 59, y: 389, width: 384, height: 257 } }],
  ['shaanxi', { file: 'narrow-western-terra.webp', orientation: 'landscape', frame: { x: 510, y: 355, width: 236, height: 177 } }],
  ['gansu', { file: 'sweet-serenity.webp', orientation: 'landscape', frame: { x: 110, y: 279, width: 584, height: 438 } }],
  ['qinghai', { file: 'turquoise-sea.webp', orientation: 'landscape', frame: { x: 266, y: 362, width: 252, height: 390 } }],
  ['ningxia', { file: 'quiet-summer.webp', orientation: 'landscape', frame: { x: 480, y: 363, width: 116, height: 97 } }],
  ['xinjiang', { file: 'new-vast-realm.webp', orientation: 'landscape', frame: { x: 11, y: 126, width: 400, height: 311 } }],
])

export const regions = regionRows.map(([id, name, english, nickname, description, photoAlt], index) => ({
  id, name, english, nickname, description, photoAlt,
  tone: index % 3,
  paths: geometry.shapes[id],
  anchor: geometry.anchors[id],
  artwork: artwork.get(id),
}))

export type Region = typeof regions[number]
export type RegionId = Region['id']
export const contextPaths = geometry.context
export const regionById = new Map<string, Region>(regions.map(region => [region.id, region]))
export const photoUrl = (region: Region) => {
  if (!region.photoAlt) return undefined
  return import.meta.env.BASE_URL + 'tools/food-adventure/' + (region.artwork?.file ?? region.id + '.webp')
}
