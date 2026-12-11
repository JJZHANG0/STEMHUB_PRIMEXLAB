import { IMAGES, MAJORS } from "../data/catalog.js";
import { chips, esc, rangeText, section } from "../shared.js";
import { codingLabel, codingNeed, curriculumTable } from "../planner/curriculum.js";
import { requirements } from "./requirements.js";

const nextIcon = '<svg class="icon next-icon" focusable="false" aria-hidden="true"><use href="#i-up"></use></svg>';

export const tabs = [
  ["overview", "项目概览"],
  ["tasks", "任务与成果"],
  ["conditions", "实施条件"],
  ["foundation", "基础与预习"],
  ["curriculum", "知识体系"],
  ["mentor", "导师匹配"],
];

function routes(project) {
  return `<div class="research-routes">${project.routes.map(route =>
    `<article class="research-route">
      <h4>${esc(route.name)}</h4>
      <p class="route-majors">${esc(route.majors.filter(key => MAJORS[key]).map(key => MAJORS[key]).join(" / "))}</p>
      <p>${esc(route.task)}</p>
      <dl><dt>成果</dt><dd>${esc(route.output)}</dd></dl>
    </article>`
  ).join("")}</div>`;
}

function tiers(project) {
  const labels = ["核心任务", "进阶任务", "拓展任务"];
  return `<div class="research-tiers">${project.tiers.map((tier, index) =>
    `<article class="research-tier">
      <header class="tier-header"><h4>${labels[index]}</h4>
        <span class="tier-duration"><strong>${esc(tier.h)}</strong> 小时</span></header>
      <ul>${tier.tasks.split("；").map(task => `<li>${esc(task)}</li>`).join("")}</ul>
      <p class="tier-deliver"><b>可规划成果</b>${esc(tier.deliver)}</p>
      <button type="button" class="tier-select" data-configure="${tier.h}">按 ${tier.h} 小时定制 ${nextIcon}</button>
    </article>`
  ).join("")}</div><p class="muted">定制时根据学生背景、设备条件与学习目标选择任务。实际进度和成果由导师与学生共同确认。</p>`;
}

function codingTable(project) {
  const rows = project.tiers.map(({ h }) => {
    const level = codingNeed(project, h);
    const experience = level ? codingLabel(level) : "无需已有编程经历";
    return `<tr><th scope="row">${h} 小时</th><td>${esc(experience)}</td></tr>`;
  });
  return `<table class="tbl"><thead><tr><th scope="col">辅导时数</th><th scope="col">建议编程经历</th></tr></thead>
    <tbody>${rows.join("")}</tbody></table><p class="muted">定制阶段按学生实际编程经历调整任务和入门时长。</p>`;
}

function overview(project) {
  return section("研究问题", `<p class="research-question">${esc(project.question)}</p>
    <div class="topic-tags">${chips([...project.tags, ...project.science])}</div>`)
    + section("可选研究方向", routes(project))
    + section("研究方法与成果", `<dl class="research-facts">
      ${project.posterTitle ? `<dt>海报题名</dt><dd>${esc(project.posterTitle)}</dd>` : ""}
      <dt>研究方法</dt><dd>${esc(project.methods.join("、"))}</dd>
      <dt>可规划成果</dt><dd>${esc(project.outcomes.join("、"))}</dd>
      <dt>验收参考</dt><dd>${esc(project.check)}</dd></dl>`)
    + section("课时与任务", tiers(project))
    + section("项目实施条件", requirements(project));
}

const panels = {
  overview,
  tasks: project => section("课时与任务", tiers(project))
    + section("可选研究方向", routes(project))
    + section("验收参考", `<p>${esc(project.check)}</p>`),
  conditions: project => section("项目实施条件", requirements(project)),
  foundation: project => section("最低知识要求", `<p>${esc(project.req)}</p><p class="muted">开题前由导师确认学生的学科基础。</p>`)
    + section("建议预习", `<p>${esc(project.prep)}</p>`)
    + section("编程基础参考", codingTable(project)),
  curriculum: project => section("相关大学专业", `<div class="topic-tags">${chips(project.majors.map(key => MAJORS[key]))}</div>`)
    + section("课程体系知识点", curriculumTable(project, { curriculum: "" }, true)),
  mentor: project => section("导师背景建议", `<p>${esc(project.mentor)}</p><p>导师需指导学生承担具体任务、核查原始记录，并解释${esc(project.methods.join("、"))}的方法与局限。具体人选按研究方向、学生课程体系和导师时间匹配。</p>`)
    + section("实施条件", requirements(project)),
};

export function panelContent(project, tab) {
  return panels[tab](project);
}

export function detailMarkup(project, tab) {
  if (!project) {
    return '<div class="empty-detail"><h2>暂无匹配项目</h2><p>调整专业、关键词或场地条件后再试。</p><button type="button" data-action="reset">重置筛选</button></div>';
  }
  const majors = project.majors.slice(0, 3).map(key => MAJORS[key]).join(" / ");
  return `<article class="research-file">
    <header class="file-header">
      <div class="file-heading">
        <div class="file-id"><b>${esc(project.id)}</b><span>${esc(project.methods[0])}</span></div>
        <h2>${esc(project.title)}</h2>
        <p class="file-majors">${esc(majors)}</p>
        <button class="file-configure" type="button" data-configure="36">定制教学方案 ${nextIcon}</button>
      </div>
      <button type="button" class="file-image" data-action="zoom" aria-label="放大${esc(project.title)}参考图">
        <img src="${IMAGES[project.image]}" alt="${esc(project.title)}参考示意图">
        <span class="image-note">${esc(project.posterTitle ? project.imageKind : "项目参考图")}</span><span class="image-zoom" aria-hidden="true"><svg class="icon" focusable="false"><use href="#i-zoom"></use></svg></span>
      </button>
    </header>
    <dl class="file-specs">
      <div><dt>建议年级</dt><dd>${esc(rangeText(project))}</dd></div>
      <div><dt>学习场地</dt><dd>${esc(project.setting)}</dd></div>
      <div><dt>可选课时</dt><dd>${esc(project.tiers.map(t => t.h).join(" / "))} 小时</dd></div>
    </dl>
    <div class="file-tabs" role="tablist" aria-label="项目档案栏目">
      ${tabs.map(([key, label]) => `<button type="button" role="tab" id="tab-${key}" aria-controls="project-tab-panel" aria-selected="${key === tab}" tabindex="${key === tab ? 0 : -1}" data-tab="${key}">${label}</button>`).join("")}
    </div>
    <div class="file-body" role="tabpanel" tabindex="0" id="project-tab-panel" aria-labelledby="tab-${tab}">${panelContent(project, tab)}</div>
  </article>`;
}
