import { box, esc } from "../shared.js";

export function requirements(project, plan = null) {
  const { env, hardware, software, consumables, safety } = project.resources;
  const rows = [
    ["实验环境与场地", env],
    ["硬件与仪器", hardware],
    ["软件与数据环境", software],
    ["材料与耗材", consumables],
    ["安全与实施前确认", safety],
  ];
  const schedule = plan
    ? `<div class="tier-summary"><b>本方案资源使用安排 · ${esc(plan.h)} 小时</b><p>${esc(plan.resourceUse)}</p></div>`
    : "";
  return `<div class="requirements">${rows.map(([title, value]) => box(title, value)).join("")}</div>
    ${schedule}
    <p class="muted">型号、数量、费用、软件授权、机时及场地排期由教研团队或实验室确认。使用仿真或既有数据时，须标明来源。</p>`;
}
