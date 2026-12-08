import { FLAGSHIP_PROJECTS, LAB_PROJECTS, type LocalizedText, type ProjectItem } from "./projects";

interface ExpeditionStop {
  project: ProjectItem;
  location: LocalizedText;
  sceneDescription: LocalizedText;
}

const projects = [...FLAGSHIP_PROJECTS, ...LAB_PROJECTS];

function stop(projectId: string, location: LocalizedText, sceneDescription: LocalizedText): ExpeditionStop {
  const project = projects.find(item => item.id === projectId);
  if (!project) throw new Error(`Unknown expedition project: ${projectId}`);
  return { project, location, sceneDescription };
}

export const EXPEDITION: readonly ExpeditionStop[] = [
  stop("loomind", { zh: "拉尔斯水汽农场", en: "Lars Moisture Farm" }, {
    zh: "低矮的沙色穹顶旁，一座座水汽凝结塔从沙地上伸出。",
    en: "Slender moisture vaporators rise from the sand beside a low, domed homestead.",
  }),
  stop("sticker", { zh: "莫斯埃斯帕集市", en: "Mos Espa Market" }, {
    zh: "集市里的摊位撑着遮阳篷，在沙色街巷间投下阴影。",
    en: "Market awnings shade the stalls along a sandy lane in Mos Espa.",
  }),
  stop("games", { zh: "邦塔赛车整备区", en: "Boonta Race Paddock" }, {
    zh: "整备区里，一辆飞梭赛车的两台引擎并排伸向赛道。",
    en: "A podracer’s twin engines point out of the paddock toward the course.",
  }),
  stop("artoo", { zh: "机器人修理铺", en: "Droid Workshop" }, {
    zh: "修理铺的工作台旁，几台机器人正等着检修。",
    en: "Droids wait for repairs beside a workbench in the workshop.",
  }),
  stop("acorncards", { zh: "沙丘学堂", en: "Dune Schoolhouse" }, {
    zh: "沙漠学堂的遮篷下，长凳面向黑板，一旁立着书架。",
    en: "Benches face a chalkboard under a shade canopy, with a bookcase beside the open-air classroom.",
  }),
  stop("aerial", { zh: "沙丘之海中继站", en: "Dune Sea Relay" }, {
    zh: "中继站的碟形天线越过沙丘，朝着远方倾斜。",
    en: "Relay dishes tilt toward the horizon above the dunes.",
  }),
  stop("pilotmeter", { zh: "沙漠起降坪", en: "Desert Landing Pad" }, {
    zh: "控制塔俯瞰圆形起降坪，航标灯沿着平台边缘排列。",
    en: "A control tower overlooks a round landing pad ringed with beacons.",
  }),
  stop("pptx", { zh: "峡谷档案馆", en: "Canyon Archive" }, {
    zh: "峡谷岩壁上嵌着封闭的档案库门，一列列数据柜竖在门边。",
    en: "Upright data banks flank a sealed archive door cut into the canyon wall.",
  }),
  stop("xstack", { zh: "贾瓦沙行车补给站", en: "Jawa Sandcrawler Depot" }, {
    zh: "一辆铁锈红的沙行车停在补给站，漆黑的履带托着高大的车身。",
    en: "A rust-red sandcrawler rests on broad black treads at the Jawa depot.",
  }),
];
