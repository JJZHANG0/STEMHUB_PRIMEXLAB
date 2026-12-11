import { MAJORS } from '../data/catalog.js';
import { uniq } from '../shared.js';
import { codingNeed, codingAdvice, courseName } from './curriculum.js';
function autoRoute(p, pr) {
  if (pr.route !== 'auto' && p.routes[+pr.route]) return p.routes[+pr.route];
  let ranks = p.routes.map((r, i) => {
    let s = 0;
    if (pr.major && r.majors.includes(pr.major)) s += 10;
    if (!pr.major && r.majors.includes(p.majors[0])) s += 4;
    let txt = r.name + ' ' + r.task + ' ' + r.output;
    if (pr.goal === '工程作品' && /装置|结构|样机|原型|支架|控制|制造|系统集成|CAD|实物|接口/.test(txt)) s += 4;
    if (pr.goal === '算法与软件' && /算法|代码|程序|软件|脚本|机器学习|计算建模|仿真/.test(txt)) s += 4;
    if (['学术研究与报告', '实验与数据'].includes(pr.goal) && /测量|误差|理论|材料|数据|统计|物理|实验|模型验证|定量/.test(txt)) s += 4;
    if (pr.purpose === 'epq' && /测量|误差|理论|材料|数据|统计|物理|实验|模型验证|定量|对照/.test(txt)) s += 5;
    if (pr.purpose === 'competition' && /性能|优化|控制|系统|开发|制造|测试|算法|可靠性|设计|展示/.test(txt)) s += 5;
    const regions = pr.regions || [];
    if (regions.includes('英国') && /理论|模型|物理|测量|材料|数学/.test(r.name)) s += 2;
    if (regions.some(x => ['香港', '新加坡'].includes(x)) && /工程|系统|控制|开发|制造|测试|算法/.test(r.name)) s += 2;
    if (regions.includes('美国') && /设计|工程|原型|算法|交互/.test(r.name)) s += 2;
    return {
      r,
      s,
      i
    };
  }).sort((a, b) => b.s - a.s || a.i - b.i);
  return ranks[0].r;
}
const subjectOrder = {
  PHY: ['物理', '数学', '计算机'],
  APH: ['物理', '数学', '计算机'],
  OPT: ['物理', '数学', '计算机'],
  NAT: ['物理', '化学', '数学', '生物'],
  EEE: ['物理', '计算机', '数学'],
  ME: ['物理', '数学', '计算机'],
  MSE: ['化学', '物理', '数学'],
  CHM: ['化学', '物理', '数学'],
  CSE: ['计算机', '数学', '物理'],
  MATH: ['数学', '计算机', '物理'],
  ROB: ['计算机', '物理', '数学'],
  BME: ['生物', '物理', '化学', '数学'],
  BIO: ['生物', '化学', '计算机', '数学'],
  ENV: ['化学', '物理', '生物', '数学'],
  IND: ['数学', '计算机', '物理'],
  ENE: ['物理', '数学', '化学'],
  AERO: ['物理', '数学', '计算机'],
  MAR: ['物理', '数学', '计算机'],
  CIV: ['物理', '数学', '计算机'],
  HCI: ['计算机', '数学', '物理'],
  ENG: ['物理', '数学', '计算机']
};
function knowledge(p, pr) {
  let order = uniq([...(subjectOrder[pr.major || p.majors[0]] || []), ...Object.keys(p.topics)]).filter(s => p.topics[s]);
  if (pr.goal === '算法与软件' && p.topics['计算机']) order = uniq(['计算机', '数学', ...order]).filter(s => p.topics[s]);
  if (pr.goal === '实验与数据' && p.topics['数学']) order = uniq([order[0], '数学', ...order]).filter(s => p.topics[s]);
  let selected = order.slice(0, pr.hours === 24 ? 2 : 3);
  return selected.map(s => ({
    subject: s,
    topic: p.topics[s],
    course: pr.curriculum && pr.curriculum !== '其他' ? courseName(s, pr.curriculum, p.topics[s]) : '按已学课程与导师评估'
  }));
}
function curriculumActivity(p, pr, k) {
  const topic = k.map(x => x.subject + '：' + x.topic).join('；');
  const early = pr.grade !== null && pr.grade <= 10;
  let a = {
    'A-Level': '将课内定义、公式或函数关系连接到项目，完成一组量纲/图像/计算练习；超出已学AS/A2内容的部分由导师分层讲解。',
    'IB DP': '从可检验问题出发，设计变量、对照与原始记录，建立不确定度和证据评价表；按SL/HL实际学习进度拓展。',
    'AP / 美高': '用可计算的模型或数据例题解释项目现象，练习图表解读、预测与误差；计算机项目练习算法或程序跟踪。',
    'IGCSE / GCSE': '先用图示、单位换算、比例与简单图表理解现象；高级理论只做直观铺垫。',
    'HKDSE': '把相关学科知识转化为可复算例题与实验数据图；根据学生实际M1/M2与选修内容选择拓展。',
    '中国普通高中': '以高中学科概念、基础计算和图表为起点，安排一项教师引导的工程应用练习。',
    '大学本科': '复核相关理论、数学假设与工程文献，完成一个小型推导、可复算模型或专业工具练习。'
  }[pr.curriculum] || '导师核查已学概念和工具，完成一项与研究问题直接相关的计算或操作练习。';
  return `优先学习 ${topic}。${a}${early ? ' 年级较低，先采用图解、模板和小规模数据，不要求独立掌握大学拓展理论。' : ''}`;
}
function regionActivity(p, pr, route) {
  const target = MAJORS[pr.major] || MAJORS[p.majors[0]],
    task = route.task,
    selected = pr.regions || [];
  const map = {
    英国: ['英国 · UCAS / 牛津 / 剑桥', '学术原理与论证', '以 ' + target + ' 为主线，从本次' + route.name + '任务中选择一条可解释的物理、数学或工程规律，先写出可检验预测/假设，再用本次数据或模型结果检验；分析反例、假设与误差。', '原理推导或模型说明、预测–结果对照、两道学术追问的个人回答'],
    香港: ['香港高校申请', '专业技术贡献与应用', '围绕 ' + target + '，将选定任务拆成个人可完成的技术模块，制定验收指标并执行一次验证；记录接口、关键选择、技术取舍及对应用场景的意义。', '个人技术模块说明、验收记录、专业匹配证据'],
    新加坡: ['新加坡 · NUS / NTU', '工程验证与问题解决', '围绕 ' + target + ' 完成一个具体问题的基线测试，选择一项可行的修改或替代方案并进行同条件复核；用原始记录解释问题、决策和结果。', '基线/修改测试对照、故障或限制记录、个人贡献日志'],
    美国: ['美国 · Common App', '自主探索与迭代', '由学生从本项目实际问题提出一个可控的小决策或备选方案，说明选择依据，记录试验、失败或取舍及改进，并评价适用边界或真实使用情境。', '决策记录、方案或试验对比、反思及可展示的本人任务'],
    其他: ['其他申请体系', '专业证据与个人任务', '选择一个与目标专业有关的技术问题，完成可核验的个人任务与结果复核。', '个人任务记录、方法与结果说明']
  };
  if (!selected.length) return ['个人任务验证', '从' + task + '中选一个指标，比较预期与结果，整理方法、原始记录与局限。', '一项对照或验证记录、个人贡献说明'];
  const items = selected.map(x => map[x]).filter(Boolean);
  if (items.length === 1) return [items[0][1], items[0][2], items[0][3]];
  const focuses = items.map(x => x[0] + '：' + x[1]).join('；');
  const tasks = items.map(x => x[0] + '——' + x[2]).join('\n');
  const outputs = items.map(x => x[0] + '：' + x[3]).join('；');
  return ['多地区申请 · 共用项目、分地区准备', `围绕同一个${target}课题建立共用的研究主线和真实个人贡献，再按所选地区补充不同的学习活动：${focuses}。`, `${tasks}\n共同成果：一份可追溯的个人任务记录、原始数据/代码/模型及研究反思；地区差异化材料：${outputs}`];
}
function goalActivity(p, pr, route) {
  const g = pr.goal;
  let mismatch = '';
  let d;
  if (pr.purpose === 'epq') {
    d = ['EPQ研究问题与方法设计', '将选定工程课题收敛为学生能够在当前时数与资源内回答的研究问题；明确研究范围、可检验变量、文献依据、实验/计算方法和数据来源。优先形成可行的预实验或方法验证，不把完整系统开发等同于EPQ研究。', 'EPQ研究问题与可行性说明、文献检索记录、方法/变量设计表、预实验或初步数据记录'];
    if (!/实验|测量|数据|研究|仿真|分析|模型/.test(route.name + ' ' + route.task)) mismatch = '当前任务侧重点偏工程制作；EPQ需要进一步收敛出明确、可检验的研究问题。';
  } else if (pr.purpose === 'competition') {
    d = ['竞赛规则拆解与参赛成果准备', '先核对目标赛事的官方规则、评分标准、提交格式和安全要求；把项目拆成可验收的任务，明确学生本人负责的技术模块、性能指标、测试证据和展示内容。团队赛事需如实区分个人贡献与团队成果。', '赛事规则与评分映射表、个人任务/分工表、工程笔记、性能测试记录、作品展示或答辩材料'];
  } else if (g === '工程作品') {
    let supported = p.outcomes.includes('实物/原型') || /CAD|样件|原型|装置|硬件|支架|样机|夹具|模型/.test(route.output);
    d = supported ? ['作品整理与功能验收', '整理本人负责的模块、结构或原型，按已选路线定义功能验收；制作可演示的版本与说明，区分实物、仿真及既有装置。', '功能演示（实际完成的版本）、结构/接口说明、验收表'] : ['成果展示与技术验证', '本项目以测量、仿真或数据为主，将本人完成的分析模型或实验流程做成可展示成果，不额外承诺实物。', '图表或模型演示、研究记录'];
    if (!supported) mismatch = '该课题不以实物制作作为主要成果；如实物是硬性要求，建议返回目录筛选其他课题。';
  } else if (g === '算法与软件') {
    let supported = p.outcomes.includes('代码/算法') || /代码|脚本|程序|算法|软件|模型卡|固件/.test(route.output);
    d = supported ? ['代码实现与复现验收', '将实际完成的算法、代码或软件模块整理为可复现版本，记录输入输出、关键测试和已知限制；使用模板时注明来源与本人修改。', '可复现代码/笔记本或本人修改模块、测试说明'] : ['数据分析工具与结果复现', '使用表格或导师模板复现本项目的测量/分析结果，说明方法和输入输出，不将其包装成独立软件开发。', '可复算分析表、方法说明'];
    if (!supported) mismatch = '该路线并非独立算法开发项目，若希望重点开发软件，可切换项目任务侧重点或更换课题。';
  } else if (g === '实验与数据') d = ['数据整理与实验复核', '保留原始数据、条件、单位及数据来源，复核一组记录；画出关键图表，分析重复性或误差。', '原始数据/授权数据记录、图表、误差或验证表'];else if (g === '学术研究与报告') d = ['研究证据与报告整理', '按研究问题、方法、结果、局限组织图表及个人报告，补充引用与数据来源；以可验证的结论为目标。', '个人研究报告草稿、图表与参考资料'];else if (g === '面试与文书证据') d = ['技术复盘与表达', '学生独立解释本次关键方法、自己的贡献、未达预期的原因和下一步，使用实际数据、代码或模型接受导师技术追问。', '个人证据卡、技术问答与反思记录（非代写申请文书）'];else d = ['成果复核与展示', '整理选定路线实际完成的成果，复核研究问题、方法、数据、个人贡献和局限。', '实际成果包、简短个人研究记录'];
  return {
    stage: d,
    mismatch
  };
}
export function makePlan(p, pr) {
  const h = pr.hours,
    route = autoRoute(p, pr),
    k = knowledge(p, pr);
  const need = codingNeed(p, h),
    gap = need > 0 && pr.coding >= 0 && pr.coding < need,
    low = pr.grade !== null && pr.grade < p.grade[0],
    unknown = need > 0 && pr.coding < 0,
    severe = gap && need - pr.coding >= 2,
    prepExtra = low || severe ? 4 : gap || unknown ? 2 : 0;
  const region = regionActivity(p, pr, route),
    goal = goalActivity(p, pr, route),
    base = p.tiers[0];
  let stages = [];
  const add = (n, name, task, out, use = '') => stages.push({
    n,
    name,
    task,
    out,
    use
  });
  add(4 + prepExtra, '开题与学科知识准备', curriculumActivity(p, pr, k) + (gap ? ' 编程先练习本项目最小输入输出与模板修改，检查能否独立复述。' : unknown ? ' 先核查实际编程经历并做一个工具练习。' : ''), k.map(x => x.subject + '概念练习').join('、') + '、研究问题与任务边界', '电脑、资料、教师演示；必要时在台架做基础操作');
  let baseTask = base.tasks;
  if (prepExtra) baseTask = '在导师提供的已验证环境、模板或既有数据上，从下列核心任务中先完成一个可核验的最小任务：' + baseTask + '。不要求从零完成全部模块。';else baseTask = '先完成以下基线任务，按所选侧重点收敛到一个主要模块：' + baseTask;
  add(8 - prepExtra, '核心工程 / 实验基线', baseTask, prepExtra ? '最小模块、原始记录或可复算基线（视实际完成情况）' : base.deliver, '使用项目核心仪器、软件或授权数据；如需实机，须提前核实');
  add(6, '专业方向专项：' + route.name, route.task + '。本阶段将其作为核心任务的深入或验证，不另行扩大成完整系统。', route.output, '使用该侧重点对应的核心资源、已有样品或数据');
  if (h >= 36) {
    const t = p.tiers[1];
    add(10, '扩展任务 / 对照与测试', severe || low ? '优先重复或完成基线、弥补准备不足；若通过验收，再从下列任务中选择一项：' + t.tasks : '根据专项方向与进度，从下列任务中选择与本次目标最相关的一项：' + t.tasks, severe || low ? '基线复核记录；扩展成果视验收情况确定' : '选定扩展任务的记录与验证成果（参考：' + t.deliver + '）', '第二轮仪器/软件使用；额外样本或耗材按任务确认');
  }
  if (h >= 48) {
    const t = p.tiers[2];
    add(10, '进一步验证 / 改进', severe || low ? '优先复核基线和补充任务，只有条件满足才选做：' + t.tasks : '围绕前面已完成的模块选取一项独立验证或改进：' + t.tasks, severe || low ? '重复测试与局限记录；不承诺完整拓展成果' : '选定的进一步验证结果（参考：' + t.deliver + '）', '按实际进度安排额外测试、样品或仿真工况');
  }
  add(h === 24 ? 3 : h === 36 ? 4 : 5, region[0], region[1], region[2], '复用前面采集的记录或已获准数据；需要补测时由导师确认');
  add(h === 24 ? 3 : h === 36 ? 4 : 5, goal.stage[0], goal.stage[1], goal.stage[2], '电脑、原始记录、已完成的模型/代码/样件');
  let warn = [];
  if (gap) warn.push('学生自述编程经历低于本档建议。已在固定时数内增加' + prepExtra + '小时的入门准备并缩小核心范围，必要时另行预习；不能承诺独立完成全部原任务。');else if (unknown) warn.push('编程经历未确认，预留' + prepExtra + '小时核查和入门练习；导师应在开题前确认。');
  if (low) warn.push('当前年级低于项目建议范围，按基础教学与局部任务规划，须经导师确认后开课。');
  if (pr.grade && pr.grade > p.grade[1]) warn.push('当前年级高于项目建议范围，请导师核实学术挑战及必要的任务调整。');
  if (pr.major && !p.majors.includes(pr.major)) warn.push('该目标专业不属于项目已有直接关联专业；当前方案为跨专业探索建议，建议核实适配性。');
  if (pr.major && p.majors.includes(pr.major) && !route.majors.includes(pr.major)) warn.push('手动或目标优先的任务侧重点与目标专业不是直接对应，需核实侧重是否合理。');
  if (goal.mismatch) warn.push(goal.mismatch);
  if (p.pending) warn.push('开课前需先确认项目资源、导师、实验室及具体研究任务可用性。');
  if (pr.notes) warn.push('顾问备注中的限制为待人工核实条件，不自动视作设备或时间已满足。');
  const resourceUse = stages.filter(x => /核心工程|专项|扩展任务|进一步验证/.test(x.name)).map(x => x.name + ' ' + x.n + 'h').join('；') + '。这些是教学工作时段，并非设备连续占用时数；现场机时、准备/清洁、长周期观察、软件许可及耗材用量另确认。';
  return {
    p,
    h,
    route,
    k,
    stages,
    resourceUse,
    warn,
    goal,
    region,
    preflight: codingAdvice(p, pr, h),
    summary: `以「${route.name}」为主要任务方向，围绕 ${MAJORS[pr.major] || MAJORS[p.majors[0]]}，在 ${h} 小时内优先完成一个可核验的核心任务。结合${pr.curriculum || '学生实际课程'}、${pr.region ? pr.region + '申请' : '专业探索'}和${pr.goal || '综合学习'}目标及${pr.purpose === 'epq' ? 'EPQ独立研究' : pr.purpose === 'competition' ? '竞赛备赛' : '常规工程实践'}用途安排知识准备、专项任务、验证和成果表达。`,
    outputs: uniq(stages.map(s => s.out))
  };
}
