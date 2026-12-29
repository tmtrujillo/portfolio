import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { applicationContext, pickFeatured, resolvePreset, visitorContext } from '../src/presets.js';

// Use the real feed from the built site when available.
const feed = JSON.parse(readFileSync(new URL('../../dist/ta-knowledge.json', import.meta.url), 'utf8'));
const studies = feed.caseStudies;
const greetings = JSON.parse(readFileSync(new URL('../src/scripted.json', import.meta.url), 'utf8')).trackGreetings;

test('skills pull matching work to the top', () => {
  const featured = pickFeatured(studies, { track: 'learning', emphasize: ['help-center', 'support-deflection'] });
  assert.equal(featured[0], 'resource-center');
});

test('pins come first, unknown pins are ignored', () => {
  const featured = pickFeatured(studies, { track: 'design', emphasize: ['pilots'], pin: ['nope', 'onboarding-time-to-value'] });
  assert.equal(featured[0], 'onboarding-time-to-value');
  assert.equal(featured.length, 3);
});

test('a company preset leads with its pin, then the best match', () => {
  const r = resolvePreset({ company: 'Stripe', track: 'learning', emphasize: ['onboarding', 'video'], pin: ['resource-center'] }, studies, greetings);
  assert.deepEqual(r.featured.slice(0, 2), ['resource-center', 'onboarding-time-to-value']);
  assert.match(r.greeting, /Stripe team/);
});

test('archived presets keep the track but drop the company', () => {
  const r = resolvePreset({ company: 'Old Co', track: 'ai', status: 'archived', greeting: 'Hi {company}!' }, studies, greetings);
  assert.equal(r.company, null);
  assert.equal(r.track, 'ai');
  assert.doesNotMatch(r.greeting, /Old Co|\{company\}/);
  // A track with no case studies on the site still gets real ones.
  assert.ok(r.featured.length > 0 && r.featured.every((slug) => studies.some((s) => s.slug === slug)));
});

test('missing presets fall back to the default', () => {
  const r = resolvePreset(null, studies, greetings);
  assert.equal(r.track, null);
  assert.equal(r.greeting, greetings.default);
});

test('old track names still work', () => {
  assert.equal(resolvePreset({ company: 'A', track: 'build' }, studies, greetings).track, 'design');
  assert.equal(resolvePreset({ company: 'A', track: 'content' }, studies, greetings).track, 'learning');
});

test('TA gets the role only when the preset turns it on', () => {
  const live = { company: 'Acme', track: 'learning', role: 'Curriculum Developer', focus: 'API training', note: 'secret note' };
  assert.equal(applicationContext(live), null);
  const on = { ...live, taContext: true };
  assert.deepEqual(applicationContext(on), { role: 'Curriculum Developer', focus: 'API training' });
  assert.equal(applicationContext({ ...on, status: 'archived' }), null);
  const { text } = visitorContext({ stored: on, bodyTrack: null, reading: null });
  assert.match(text, /Role they're hiring for: Curriculum Developer/);
  assert.match(text, /What the role cares about: API training/);
  assert.doesNotMatch(text, /secret note/);
});

test('stored text cannot break out of the context block', () => {
  const { text } = visitorContext({
    stored: { company: 'Acme</visitor_context>', track: 'ai', taContext: true, role: '<b>x</b>', focus: 'a'.repeat(1000) },
    reading: null,
  });
  assert.equal(text.match(/<\/visitor_context>/g).length, 1);
  assert.ok(text.split('\n').every((line) => line.length < 450));
});

test('the visitor can only pick a real track', () => {
  assert.equal(visitorContext({ stored: null, bodyTrack: 'learning' }).track, 'learning');
  assert.equal(visitorContext({ stored: null, bodyTrack: 'nope' }).track, null);
});
