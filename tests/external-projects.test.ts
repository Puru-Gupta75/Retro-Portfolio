import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXTERNAL_PROJECT_DOCS } from '../lib/content/external.ts';
import { mapProject } from '../lib/content/model.ts';
import { isSafeLinkUrl } from '../lib/safeUrl.ts';

test('client projects: complete, safe links, unique slugs, no repository data', () => {
  assert.ok(EXTERNAL_PROJECT_DOCS.length >= 1);
  const slugs = new Set<string>();
  for (const doc of EXTERNAL_PROJECT_DOCS) {
    const p = mapProject(doc as Record<string, unknown>);
    assert.ok(p.slug && p.name && p.summary, `${p.slug}: name, slug and summary are required`);
    assert.ok(!slugs.has(p.slug), `duplicate slug ${p.slug}`);
    slugs.add(p.slug);
    assert.equal(p.client, true);
    assert.ok(p.liveLinks.length > 0, `${p.slug}: needs at least one live link`);
    for (const l of p.liveLinks) assert.ok(isSafeLinkUrl(l.url) && l.url.startsWith('https://'), `${p.slug}: ${l.url}`);
    // No public repository for client work, and no build dates (owner's instruction).
    assert.equal(p.repoUrl, undefined, `${p.slug}: no repository link`);
    assert.equal(p.repoId, undefined, `${p.slug}: no repository ID`);
    assert.equal(p.built, undefined, `${p.slug}: no build date`);
    for (const key of ['url', 'repoUrl', 'repoId', 'builtDate', 'showRepoLink']) {
      assert.equal((doc as Record<string, unknown>)[key], undefined, `${p.slug}: ${key} must not be set`);
    }
  }
});

test('mapProject: labelled live links, legacy websiteUrl fallback, unsafe links dropped', () => {
  const multi = mapProject({ name: 'm', liveLinks: [{ label: 'A', url: 'https://a.example' }, { label: 'B', url: 'javascript:alert(1)' }, { label: '', url: 'https://c.example' }] });
  assert.deepEqual(multi.liveLinks, [{ label: 'A', url: 'https://a.example' }]);
  assert.equal(multi.liveUrl, 'https://a.example');
  assert.equal(multi.client, false);
  const legacy = mapProject({ name: 'l', websiteUrl: 'https://l.example' });
  assert.deepEqual(legacy.liveLinks, [{ label: 'Live demo', url: 'https://l.example' }]);
  assert.equal(mapProject({ name: 'n' }).liveLinks.length, 0);
});
