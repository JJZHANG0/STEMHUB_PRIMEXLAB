import { esc } from '../shared.js';
const codingLevels = ['没有编程经验', '图形化编程（如 Scratch）', '基础 Python / C / C++ 等文本编程', '独立完成过编程项目', '学习过算法与数据结构', '深入算法研究或性能优化'];
// Recommended entry levels for 24/36/48h scoped work; not admission cutoffs.
// Levels are project-specific planning suggestions, not historical source claims.
const codingReq = {
  E01: [0, 1, 2],
  E02: [1, 2, 3],
  E03: [2, 2, 3],
  E04: [1, 2, 3],
  E05: [1, 2, 3],
  E06: [1, 2, 3],
  E07: [2, 2, 3],
  E08: [2, 3, 4],
  E09: [2, 3, 4],
  P01: [0, 0, 1],
  P02: [2, 2, 3],
  P03: [2, 3, 3],
  P04: [0, 0, 0],
  O01: [0, 0, 1],
  O02: [0, 1, 2],
  O03: [0, 0, 1],
  O04: [0, 0, 0],
  O05: [0, 0, 1],
  O06: [1, 2, 2],
  O07: [1, 2, 3],
  X01: [0, 1, 2],
  X02: [0, 0, 0],
  X03: [0, 0, 0],
  X04: [0, 0, 0],
  X05: [0, 0, 0],
  X06: [0, 0, 0],
  X07: [0, 0, 0],
  X08: [0, 0, 0],
  X09: [0, 0, 0],
  X10: [0, 0, 0],
  X11: [0, 0, 1],
  X12: [0, 0, 0],
  M01: [0, 0, 1],
  M02: [1, 2, 2],
  M03: [0, 1, 2],
  M04: [0, 0, 0],
  M05: [0, 0, 0],
  M06: [1, 2, 2],
  M07: [2, 2, 3],
  B01: [0, 0, 1],
  B02: [0, 0, 1],
  B03: [0, 0, 0],
  B04: [2, 2, 3],
  C01: [1, 2, 3],
  C02: [0, 1, 2],
  C03: [1, 2, 2],
  A01: [0, 1, 2],
  A02: [0, 0, 1],
  A03: [2, 2, 3],
  A04: [0, 0, 0],
  V01: [1, 2, 3],
  W01: [1, 2, 2],
  DS01: [0, 1, 2],
  N01: [1, 2, 3],
  N02: [0, 1, 2],
  N03: [0, 1, 2],
  N04: [0, 1, 2],
  N05: [0, 1, 2],
  N06: [0, 1, 2],
  N07: [1, 2, 3],
  N08: [1, 2, 3],
  N09: [0, 1, 2],
  N10: [0, 1, 1],
  N11: [0, 1, 2],
  N12: [0, 1, 2],
  N13: [1, 2, 3],
  N14: [1, 2, 3],
  N15: [0, 1, 2],
  N16: [1, 2, 3],
  N17: [0, 1, 2],
  N18: [1, 2, 3],
  N19: [0, 1, 2],
  N20: [0, 0, 1],
  N21: [1, 2, 3],
  N22: [1, 2, 3],
  N23: [1, 2, 3],
  N24: [1, 2, 3],
  N25: [0, 1, 2],
  N26: [1, 2, 3],
  N27: [1, 2, 3],
  N28: [1, 2, 3],
  N29: [1, 2, 3],
  N30: [1, 2, 3],
  N31: [2, 2, 3],
  N32: [1, 2, 3],
  N33: [0, 1, 2],
  N34: [0, 1, 2],
  N35: [0, 1, 2],
  N36: [1, 2, 3],
  N37: [1, 2, 3],
  N38: [1, 2, 3],
  N39: [0, 0, 1],
  N40: [0, 0, 1],
  N41: [2, 2, 3],
  N42: [1, 2, 3],
  N43: [0, 1, 2],
  N44: [1, 2, 3]
};
export const codingLabel = l => l < 0 ? '尚未了解' : 'P' + l + ' · ' + codingLevels[l];
export function codingNeed(p, h) {
  return (codingReq[p.id] || [0, 0, 0])[[24, 36, 48].indexOf(h)] ?? 0;
}
export function codingAdvice(p, pr, h) {
  const n = codingNeed(p, h);
  if (!n) return '本档任务不要求已有编程经验；如需编程，可使用导师提供的模板、表格或入门工具。';
  if (pr.coding < 0) return '本档建议具备 ' + codingLabel(n) + '；请向学生了解实际编程经历，具体语言与工具以项目要求为准。';
  if (pr.coding < n) return '当前自述为 ' + codingLabel(pr.coding) + '；本档建议 ' + codingLabel(n) + '。建议先预习相关语言和工具，或缩小任务范围，由导师确认。';
  return '当前自述为 ' + codingLabel(pr.coding) + '，达到本档建议编程层级；仍需核查具体语言、软件与项目经验。';
}
export function courseName(s, course, topic) {
  const phys = course === 'AP / 美高' ? /光|量子|半导体|原子|热|偏振/.test(topic) ? 'AP Physics 2 / 相关拓展' : /电|信号|磁/.test(topic) ? 'AP Physics 2 / Physics C: E&M（按内容）' : 'AP Physics 1 / Physics C: Mechanics' : 'Physics';
  const maps = {
    'A-Level': {
      '物理': 'AS/A-Level Physics',
      '数学': 'AS/A-Level Mathematics / Further Maths 拓展',
      '计算机': 'A-Level Computer Science / IT 与工程拓展',
      '化学': 'A-Level Chemistry',
      '生物': 'A-Level Biology'
    },
    'IB DP': {
      '物理': 'IB DP Physics SL/HL',
      '数学': 'Mathematics AA/AI SL/HL',
      '计算机': 'IB DP Computer Science / 工程拓展',
      '化学': 'IB DP Chemistry SL/HL',
      '生物': 'IB DP Biology SL/HL'
    },
    'AP / 美高': {
      '物理': phys,
      '数学': /概率|统计|回归|误差/.test(topic) ? 'AP Statistics / Precalculus / Calculus（按主题）' : 'AP Precalculus / Calculus AB/BC（按主题）',
      '计算机': 'AP Computer Science A / Principles；Python 等为拓展',
      '化学': 'AP Chemistry',
      '生物': 'AP Biology'
    },
    'IGCSE / GCSE': {
      '物理': 'IGCSE/GCSE Physics + 高阶拓展',
      '数学': 'IGCSE/GCSE Mathematics + 高阶拓展',
      '计算机': 'IGCSE/GCSE Computer Science',
      '化学': 'IGCSE/GCSE Chemistry',
      '生物': 'IGCSE/GCSE Biology'
    },
    'HKDSE': {
      '物理': 'HKDSE Physics + 拓展',
      '数学': 'HKDSE Mathematics / M1/M2（按主题）',
      '计算机': 'HKDSE ICT + 工程拓展',
      '化学': 'HKDSE Chemistry',
      '生物': 'HKDSE Biology'
    },
    '中国普通高中': {
      '物理': '高中物理及选修拓展',
      '数学': '高中数学及建模拓展',
      '计算机': '信息技术/通用技术及编程拓展',
      '化学': '高中化学',
      '生物': '高中生物学'
    },
    '大学本科': {
      '物理': '大学物理 / 专业实验',
      '数学': '高等数学 / 线性代数 / 概率统计',
      '计算机': '程序设计 / 工程计算',
      '化学': '普通化学 / 分析或材料化学',
      '生物': '细胞与分子生物学'
    }
  };
  return maps[course]?.[s] || s + '（概念衔接）';
}
export function curriculumTable(p, pr, full = false) {
  let cs = pr.curriculum && pr.curriculum !== '其他' ? [pr.curriculum, ...['A-Level', 'IB DP', 'AP / 美高'].filter(s => s !== pr.curriculum)] : ['A-Level', 'IB DP', 'AP / 美高'];
  if (!full) cs = pr.curriculum && pr.curriculum !== '其他' ? [pr.curriculum] : cs;
  return `<div class="curriculum-scroll" role="region" aria-label="课程体系知识点对照" tabindex="0" style="overflow:auto"><table class="tbl"><thead><tr><th style="width:15%">学科</th><th style="width:${cs.length === 1 ? '48%' : '30%'}">项目相关知识点</th>${cs.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${Object.entries(p.topics).map(([s, t]) => `<tr><td><b>${esc(s)}</b></td><td>${esc(t)}</td>${cs.map(c => `<td>${esc(courseName(s, c, t))}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="muted" style="margin-top:7px">仅为学科概念和能力的衔接建议，具体考试局、SL/HL或AS/A2课标须按学生实际科目核验；标注拓展的知识不默认属于高中必修。</p>`;
}
