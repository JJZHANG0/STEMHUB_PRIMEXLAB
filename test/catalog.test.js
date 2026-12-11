import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { IMAGES, MAJORS, PROJECTS } from "../src/data/catalog.js";
import { detailMarkup, tabs } from "../src/library/detail.js";
import { esc } from "../src/shared.js";

test("catalog records have unique IDs and complete asset, major, and tier references", () => {
  assert.ok(PROJECTS.length > 0);
  assert.equal(new Set(PROJECTS.map(project => project.id)).size, PROJECTS.length);
  for (const project of PROJECTS) {
    assert.ok(IMAGES[project.image], `${project.id}: unknown illustration`);
    assert.ok(existsSync(new URL(IMAGES[project.image])), `${project.id}: missing image file`);
    const majors = [...project.majors, ...project.routes.flatMap(route => route.majors)];
    for (const code of majors) assert.ok(MAJORS[code], `${project.id}: unknown major ${code}`);
    assert.deepEqual(project.tiers.map(tier => tier.h), [24, 36, 48], project.id);
    for (const tier of project.tiers) {
      assert.ok(tier.tasks.trim() && tier.deliver.trim(), `${project.id}: incomplete ${tier.h}h tier`);
    }
  }
});

test("every catalog project renders a complete detail panel for all six tabs", () => {
  assert.equal(tabs.length, 6);
  for (const project of PROJECTS) {
    for (const [id] of tabs) {
      const html = detailMarkup(project, id);
      const location = `${project.id}/${id}`;
      assert.ok(html.includes(`<h2>${esc(project.title)}</h2>`), location);
      assert.ok(html.includes(`aria-labelledby="tab-${id}"`), location);
      assert.ok(html.includes('<section class="section"><h3>'), location);
      assert.doesNotMatch(html, /\b(?:undefined|NaN)\b/, location);
    }
  }
});
