import assert from 'node:assert/strict';
import test from 'node:test';
import { PROJECTS } from '../src/data/catalog.js';
import { planContent } from '../src/planner/content.js';
import { makePlan } from '../src/planner/plan.js';

test('every project preserves its teaching-hour budget and renders all three plan purposes', () => {
  for (const project of PROJECTS) {
    for (const hours of [24, 36, 48]) {
      for (const purpose of ['general', 'epq', 'competition']) {
        const profile = {
          hours, purpose, grade: 8, coding: 0, curriculum: 'IB DP',
          major: project.majors[0], regions: ['英国', '美国'], region: '英国、美国',
          goal: '学术研究与报告', route: 'auto', notes: '<待确认>'
        };
        const plan = makePlan(project, profile);
        const scenario = [project.id, hours, purpose].join('/');
        assert.equal(plan.stages.reduce((total, stage) => total + stage.n, 0), hours, scenario);
        assert.ok(plan.stages.every(stage => stage.n > 0), scenario);
        assert.ok(project.routes.includes(plan.route), scenario);
        const html = planContent(plan, profile);
        assert.ok(html.includes('&lt;待确认&gt;'), scenario);
        assert.ok(html.includes('英国申请笔记') && html.includes('美国申请笔记'), scenario);
        assert.doesNotMatch(html, /\b(?:undefined|NaN)\b/, scenario);
      }
    }
  }
});
