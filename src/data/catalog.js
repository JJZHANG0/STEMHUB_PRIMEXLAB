import E from "./projects/e.js";
import P from "./projects/p.js";
import O from "./projects/o.js";
import X from "./projects/x.js";
import M from "./projects/m.js";
import B from "./projects/b.js";
import C from "./projects/c.js";
import A from "./projects/a.js";
import V from "./projects/v.js";
import W from "./projects/w.js";
import DS from "./projects/ds.js";
import N from "./projects/n.js";
import posterDesign from "./projects/poster-design.js";
import posterSystems from "./projects/poster-systems.js";
import posterResearch from "./projects/poster-research.js";

const posterProjects = [...posterDesign, ...posterSystems, ...posterResearch];

export const PROJECTS = [
  ...E,
  ...P,
  ...O,
  ...X,
  ...M,
  ...B,
  ...C,
  ...A,
  ...V,
  ...W,
  ...DS,
  ...N,
  ...posterProjects,
];

export const MAJORS = {
  "EEE": "电子电气与嵌入式",
  "CSE": "计算机科学与软件工程",
  "ROB": "机器人与自动化",
  "ME": "机械工程与制造",
  "MSE": "材料科学与工程",
  "PHY": "物理学",
  "APH": "应用物理学",
  "OPT": "光学与光电工程",
  "MATH": "应用数学 / 计算科学",
  "CIV": "土木与结构工程",
  "AERO": "航空航天工程",
  "MAR": "海洋工程",
  "ENE": "能源与可持续工程",
  "ENV": "环境科学与工程",
  "BME": "生物医学工程",
  "BIO": "生物科学 / 生物信息学",
  "CHM": "化学 / 应用化学",
  "IND": "工业与系统工程",
  "HCI": "人机交互与产品设计",
  "ENG": "通用工程 / 工程科学",
  "NAT": "自然科学（物理与材料方向）"
};

export const MAJOR_ORDER = ["ENG", "ME", "EEE", "CSE", "ROB", "MSE", "PHY", "APH", "OPT", "NAT", "MATH", "CIV", "AERO", "MAR", "ENE", "ENV", "BME", "IND", "HCI", "CHM", "BIO"];

const files = {
  "environment-sensor": "environment-sensor.webp",
  "rov": "rov.webp",
  "physics-bench": "physics-bench.webp",
  "route": "route.webp",
  "bridge-deflection": "bridge-deflection.webp",
  "gfp": "gfp.webp",
  "spectrometer": "spectrometer.webp",
  "water-station": "water-station.webp",
  "plant-fluorescence": "plant-fluorescence.webp",
  "solar-buoy": "solar-buoy.webp",
  "quadruped": "quadruped.webp",
  "cantilever": "cantilever.webp",
  "robot-arm": "robot-arm.webp",
  "survey-boat": "survey-boat.webp",
  "tribology": "tribology.webp",
  "oral-history": "oral-history.webp",
  "newton-rings": "newton-rings.webp",
  "humanoid": "humanoid.webp",
  "physics-data": "physics-data.webp",
  "robot-vision": "robot-vision.webp",
  "camera-mount": "camera-mount.webp",
  "ground-effect": "ground-effect.webp",
  "prism-optics": "prism-optics.webp",
  "calibration": "calibration.webp",
  "sensor-logger": "sensor-logger.webp",
  "photonic-crystal": "photonic-crystal.webp",
  "autonomous-rover": "autonomous-rover.webp",
  "microfluidic-chip": "microfluidic-chip.webp",
  "algae": "algae.webp",
  "oxygen": "oxygen.webp",
  "accessible-guide": "accessible-guide.webp",
  "stm-rig": "stm-rig.webp",
  "nba": "nba.webp",
  "colorimetry": "colorimetry.webp",
  "automotive": "automotive.webp",
  ...Object.fromEntries(posterProjects.map(({ image }) => [image, image + ".webp"]))
};

export const IMAGES = Object.fromEntries(
  Object.entries(files).map(([key, file]) => [
    key, new URL(`../../assets/projects/${file}`, import.meta.url).href,
  ]),
);
