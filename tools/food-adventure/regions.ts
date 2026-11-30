import geometry from './map-shapes.json'

const regionRows = [
  ['heilongjiang', '黑龙江', 'Black Dragon River', '黑色巨龙之江', '冰雪与林海之间，从哈尔滨出发。', '哈尔滨冰雪节'],
  ['jilin', '吉林', 'Lucky Forest', '幸运之森'],
  ['liaoning', '辽宁', 'Distant Peace', '遥远的和平'],
  ['beijing', '北京', 'North Capital', '北境帝都'],
  ['tianjin', '天津', 'Heavenly Ford', '天国浅滩'],
  ['hebei', '河北', 'River North', '江北大地'],
  ['shanxi', '山西', 'Mountain West', '西山秘境'],
  ['inner-mongolia', '内蒙古', 'Inner Mongolia', '古老辽阔的内陆腹地'],
  ['shanghai', '上海', 'Upper Sea', '海上之城'],
  ['jiangsu', '江苏', 'Waking River', '河流苏醒'],
  ['zhejiang', '浙江', 'Winding Stream', '蜿蜒的溪流'],
  ['anhui', '安徽', 'Tranquil Emblem', '宁静的象征'],
  ['fujian', '福建', 'Blessed Harbor', '受祝福的港湾'],
  ['jiangxi', '江西', 'River West', '大江之西'],
  ['shandong', '山东', 'Eastern Peaks', '峰东原'],
  ['taiwan', '台湾', 'Terrace Bay', '高台的海湾'],
  ['henan', '河南', 'River South', '河滩以南'],
  ['hubei', '湖北', 'Northern Lakes', '湖畔北隅'],
  ['hunan', '湖南', 'Southern Lakes', '南境之湖'],
  ['guangdong', '广东', 'Wide East', '广阔东方的沃土'],
  ['guangxi', '广西', 'Wide West', '开阔的西边之境'],
  ['hainan', '海南', 'Sea South', '大海的南边'],
  ['hong-kong', '香港', 'Perfumed Haven', '芬芳的港湾'],
  ['macau', '澳门', 'Bay Gate', '海湾之门'],
  ['chongqing', '重庆', 'Double Celebration', '双喜之城'],
  ['sichuan', '四川', 'Four Circuits of Rivers', '四水环绕之地'],
  ['guizhou', '贵州', 'Prosperous Domain', '富贵之域'],
  ['yunnan', '云南', 'Cloud South', '云朵的南边'],
  ['tibet', '西藏', 'Western Treasure', '西方的宝藏'],
  ['shaanxi', '陕西', 'Narrow Western Terra', '狭长的西地'],
  ['gansu', '甘肃', 'Sweet Serenity', '甘甜的静谧'],
  ['qinghai', '青海', 'Turquoise Sea', '绿松石海洋'],
  ['ningxia', '宁夏', 'Quiet Summer', '宁静的夏天'],
  ['xinjiang', '新疆', 'New Vast Realm', '新的辽阔疆土', '从热腾腾的烤包子，到雪山脚下的湖泊。', '新疆赛里木湖'],
] as const

export const regions = regionRows.map(([id, name, english, nickname, description, photoAlt], index) => ({
  id, name, english, nickname, description, photoAlt,
  tone: index % 3,
  paths: geometry.shapes[id],
  anchor: geometry.anchors[id],
}))

export type Region = typeof regions[number]
export type RegionId = Region['id']
export const contextPaths = geometry.context
export const regionById = new Map<string, Region>(regions.map(region => [region.id, region]))
export const photoUrl = (region: Region) => region.photoAlt ? import.meta.env.BASE_URL + 'tools/food-adventure/' + region.id + '.webp' : undefined
