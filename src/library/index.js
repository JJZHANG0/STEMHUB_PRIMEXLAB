import { IMAGES, MAJORS, MAJOR_ORDER, PROJECTS } from "../data/catalog.js";
import { $, esc, projectMap } from "../shared.js";
import { detailMarkup, panelContent, tabs } from "./detail.js";

const normalizeSearch = text => text.normalize("NFKC").toLocaleLowerCase().replace(/[‐‑–—]/g, "-");

const searchableText = new Map(PROJECTS.map(project => [
  project.id,
  normalizeSearch([
    project.id, project.title, project.posterTitle, ...project.majors.map(key => MAJORS[key]),
    ...project.tags, ...project.science, project.question, project.req,
    ...project.methods, ...Object.values(project.topics), project.setting,
    ...project.routes.map(route => [route.name, route.task].join(" ")),
  ].join(" ")),
]));

function populateSelect(element, entries) {
  for (const [value, label] of entries) element.add(new Option(label, value));
}

function visibleProjects() {
  const major = $("major").value;
  const tag = $("tag").value;
  const method = $("method").value;
  const setting = $("setting").value;
  const keywords = normalizeSearch($("query").value).trim().split(/[\s,:、·]+/).filter(Boolean);
  const matches = PROJECTS.filter(project =>
    (!major || project.majors.includes(major))
    && (!tag || project.tags.includes(tag))
    && (!method || project.methods.includes(method))
    && (!setting || project.setting === setting)
    && keywords.every(word => searchableText.get(project.id).includes(word))
  );
  if ($("sort").value === "id") {
    return matches.sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
  }
  if (major) return matches.sort((a, b) => Number(b.majors[0] === major) - Number(a.majors[0] === major));
  return matches;
}

function listItem(project, active, chosen) {
  const majors = project.majors.slice(0, 2).map(key => MAJORS[key]).join(" / ");
  const status = chosen === project.id ? '<span class="card-status">当前定制</span>' : "";
  return `<button type="button" class="project-card${project.id === active ? " selected" : ""}"
    data-project="${project.id}" aria-label="查看${esc(project.title)}" aria-pressed="${project.id === active}">
    <img src="${IMAGES[project.image]}" alt="" width="60" height="60" loading="lazy">
    <span class="card-copy"><span class="card-meta"><span class="card-id">${project.id}</span>${status}</span>
      <strong>${esc(project.title)}</strong><span class="card-subject">${esc(majors)}</span></span>
  </button>`;
}

export function initLibrary({ startCustom }) {
  let active = "X01";
  let tab = "overview";
  let chosen = null;
  const list = $("list");
  const detail = $("detail");
  const filters = $("filters");
  const query = $("query");

  populateSelect($("major"), MAJOR_ORDER.map(key => [key, MAJORS[key]]));
  for (const [id, field] of [["tag", "tags"], ["method", "methods"]]) {
    const options = [...new Set(PROJECTS.flatMap(project => project[field]))];
    options.sort((a, b) => a.localeCompare(b, "zh-CN"));
    populateSelect($(id), options.map(label => [label, label]));
  }
  if ($("totalMetric")) $("totalMetric").textContent = PROJECTS.length;
  if ($("majorMetric")) $("majorMetric").textContent = MAJOR_ORDER.length;

  function render() {
    const matches = visibleProjects();
    if (!matches.some(project => project.id === active)) {
      active = matches[0]?.id;
      tab = "overview";
    }
    $("count").textContent = matches.length;
    $("countSub").textContent = matches.length === PROJECTS.length ? "" : `/ ${PROJECTS.length}`;
    list.innerHTML = matches.length
      ? matches.map(project => listItem(project, active, chosen)).join("")
      : '<p class="list-empty">没有符合条件的项目</p>';
    detail.innerHTML = detailMarkup(projectMap.get(active), tab);
  }

  function clearFilters() {
    filters.reset();
    query.value = "";
    $("sort").value = "match";
  }

  function refresh() {
    render();
    list.scrollTop = 0;
  }

  function revealCurrentRow(alignStart = false) {
    const item = list.querySelector(".selected");
    if (!item) return;
    const bounds = item.getBoundingClientRect();
    const container = list.getBoundingClientRect();
    if (alignStart || bounds.top < container.top) list.scrollTop += bounds.top - container.top;
    else if (bounds.bottom > container.bottom) list.scrollTop += bounds.bottom - container.bottom;
  }

  function showDetail() {
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    detail.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "start" });
    const heading = detail.querySelector("h2");
    heading?.setAttribute("tabindex", "-1");
    heading?.focus({ preventScroll: true });
  }

  function openTab(id, moveFocus) {
    tab = id;
    const panel = $("project-tab-panel");
    panel.innerHTML = panelContent(projectMap.get(active), tab);
    panel.setAttribute("aria-labelledby", "tab-" + tab);
    detail.querySelectorAll("[data-tab]").forEach(button => {
      const selected = button.dataset.tab === tab;
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
      if (selected && moveFocus) button.focus();
    });
  }

  filters.addEventListener("submit", event => event.preventDefault());
  filters.addEventListener("change", refresh);
  query.addEventListener("input", refresh);
  $("sort").addEventListener("change", refresh);
  $("clearQuery").addEventListener("click", () => {
    query.value = "";
    refresh();
    query.focus();
  });
  $("reset").addEventListener("click", () => { clearFilters(); refresh(); });
  $("showTop")?.addEventListener("click", () => { list.scrollTop = 0; });

  list.addEventListener("click", event => {
    const button = event.target.closest("[data-project]");
    if (!button) return;
    active = button.dataset.project;
    tab = "overview";
    for (const row of list.querySelectorAll("[data-project]")) {
      const selected = row === button;
      row.classList.toggle("selected", selected);
      row.setAttribute("aria-pressed", String(selected));
    }
    detail.innerHTML = detailMarkup(projectMap.get(active), tab);
    if (matchMedia("(max-width: 760px)").matches) showDetail();
  });

  detail.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.action === "reset") { clearFilters(); refresh(); query.focus(); }
    if (button.dataset.tab) openTab(button.dataset.tab, false);
    if (button.dataset.action === "zoom") {
      const project = projectMap.get(active);
      $("fullImage").src = IMAGES[project.image];
      $("fullImage").alt = project.title + "参考示意图";
      $("lightbox").showModal();
    }
    if (button.dataset.configure) startCustom(active, Number(button.dataset.configure));
  });
  detail.addEventListener("keydown", event => {
    const button = event.target.closest("[data-tab]");
    if (!button) return;
    const index = tabs.findIndex(([key]) => key === button.dataset.tab);
    const next = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0, End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    openTab(tabs[next][0], true);
  });
  $("closeImage").addEventListener("click", () => $("lightbox").close());
  $("lightbox").addEventListener("click", event => {
    if (event.target === $("lightbox")) $("lightbox").close();
  });

  document.addEventListener("planner:select", event => {
    chosen = event.detail;
    render();
  });

  render();
  requestAnimationFrame(() => revealCurrentRow(true));
  return {
    selectProject(id) {
      if (!projectMap.has(id)) return;
      if (!visibleProjects().some(project => project.id === id)) clearFilters();
      active = id;
      tab = "overview";
      render();
      revealCurrentRow();
      showDetail();
    },
  };
}
