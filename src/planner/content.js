import { MAJORS, IMAGES } from '../data/catalog.js';
import { esc, chips, section, gradeText } from '../shared.js';
import { requirements } from '../library/requirements.js';
import { codingLabel } from './curriculum.js';
import { applicationEvidence } from './evidence.js';
import { projectOutputSection } from './deliverables.js';

function knowledgeTable(plan, profile) {
  const rows = plan.k.map(item =>
    `<tr><td><b>${esc(item.subject)}</b></td><td>${esc(item.topic)}</td><td>${esc(item.course)}</td></tr>`
  );
  return `<div class="table-frame" role="region" aria-label="优先知识体系" tabindex="0"><table class="tbl">
    <thead><tr><th>优先学科</th><th>本方案知识点</th><th>${esc(profile.curriculum || '课程体系衔接')}</th></tr></thead>
    <tbody>${rows.join('')}</tbody></table></div>
    <p class="muted">导师会结合学生的课程进度、目标专业和可用时间，确认本次优先学习的知识点。</p>`;
}

function scheduleTable(plan) {
  const rows = plan.stages.map(stage =>
    `<tr><td>${stage.n} h</td><th scope="row">${esc(stage.name)}</th>
      <td><span class="cell-label" aria-hidden="true">学生任务与知识学习</span>${esc(stage.task)}</td>
      <td><span class="cell-label" aria-hidden="true">阶段成果与记录</span>${esc(stage.out)}</td></tr>`
  );
  const total = plan.stages.reduce((hours, stage) => hours + stage.n, 0);
  return `<div class="table-frame schedule-frame"><table class="tbl plan-tbl" role="table" aria-label="教学阶段与课时安排">
    <thead><tr><th>时数</th><th>教学阶段</th><th>学生任务与知识学习</th><th>阶段成果与记录</th></tr></thead>
    <tbody>${rows.join('')}</tbody><tfoot><tr><th colspan="4">累计辅导时数　${total} 小时</th></tr></tfoot>
    </table></div><p class="muted">导师根据实际进度选取扩展任务，记录已完成的成果及待解决的问题。</p>`;
}

export function planContent(plan, profile, report = false, image = IMAGES[plan.p.image]) {
  const project = plan.p;
  const purpose = { general: '常规工程实践', epq: 'EPQ 独立研究', competition: '竞赛备赛' }[profile.purpose] || '常规工程实践';
  const context = [
    MAJORS[profile.major] || '专业待定',
    profile.regions?.length ? profile.regions.join(' / ') + '申请' : '地区待定',
    profile.curriculum || '课程体系待定',
    gradeText(profile.grade),
    profile.goal || '综合探索'
  ];
  const header = `<div class="${report ? 'report-hero' : 'preview-head'}">
    <figure><img src="${esc(image)}" alt="${esc(project.title)}参考图"><figcaption>${esc(project.posterTitle ? project.imageKind : "项目参考图")}</figcaption></figure>
    <div><div class="eyebrow">${esc(project.id)}</div><h2>${esc(project.title)}</h2>
    <p class="plan-tags">${chips([plan.h + ' 小时', plan.route.name, purpose])}</p>
    <p class="project-question">${esc(project.question)}</p></div></div>
    <div class="profile-strip"><b>${esc(profile.student || '学生咨询方案')}</b> ${esc(profile.schools)}
    <p>${esc(context.join(' · '))}</p><p>编程经历：${esc(codingLabel(profile.coding))}</p></div>`;
  const warnings = plan.warn.length
    ? `<div class="warning"><b>开题前需确认</b><ul>${plan.warn.map(item => `<li>${esc(item)}</li>`).join('')}</ul></div>`
    : '';

  const sections = [
    ['定制学习目标', `<div class="focus-title">${esc(plan.route.name)}</div>
      <p>${esc(plan.summary)}</p><p><b>专项任务：</b>${esc(plan.route.task)}</p><p><b>目标成果：</b>${esc(plan.route.output)}</p>`],
    ['基础要求与预习', `<p><b>项目最低知识：</b>${esc(project.req)}</p><p><b>预习建议：</b>${esc(project.prep)}</p>
      <p><b>编程准备：</b>${esc(plan.preflight)}</p><p class="muted">开题前由导师核实学科基础。课外预习、场地排期及长期实验时间需单独确认。</p>`],
    ['优先知识体系', knowledgeTable(plan, profile)],
    [plan.h + ' 小时教学计划', scheduleTable(plan)],
    ['学生实际产出、文档清单与验收', projectOutputSection(plan, profile)],
    ['项目实施条件', requirements(project, plan)],
    ['导师匹配建议', `<p>${esc(project.mentor)}</p><p>优先熟悉「${esc(plan.route.name)}」所需技术、
      ${esc(project.methods.join('、'))}及对应评价方法，具备${esc(gradeText(profile.grade))}或相近阶段的指导经验，
      能核查个人贡献、方法和原始记录。涉及专用设备时，需有合规实验指导或操作人员。</p>
      <p class="muted">具体导师及推荐信安排需另行确认。</p>`],
    ['大学申请与面试证据', applicationEvidence(plan, profile)]
  ];
  if (profile.notes) sections.push(['顾问补充与待确认事项', `<p style="white-space:pre-wrap">${esc(profile.notes)}</p>`]);
  return header + warnings + sections.map(([title, body]) => section(title, body)).join('');
}
