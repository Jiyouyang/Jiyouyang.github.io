// Exercise storage failures separately from network failures in all three workers.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

async function request(edition, { asset, outage, status = 200, hit = false, disconnected = false }) {
  const origin = 'https://example.test';
  const path = asset ? '/scripts/app.js?v=test' : edition + '/index.html';
  const handlers = {};
  const tasks = [];
  const store = {
    async match() {
      if (outage === 'read') throw Error('Storage unavailable');
      return hit ? new Response('cached') : undefined;
    },
    async put() { if (outage === 'write') throw Error('Storage full'); }
  };
  const source = fs.readFileSync('.' + edition + '/sw.js', 'utf8');
  vm.runInNewContext(source, {
    self: { addEventListener(name, fn) { handlers[name] = fn; } },
    caches: { async open() { if (outage === 'open') throw Error('Storage unavailable'); return store; } },
    fetch: async () => {
      if (disconnected) throw Error('Offline');
      return new Response('network', { status });
    },
    Response, URL, location: new URL(origin)
  });
  let response;
  handlers.fetch({
    request: { method: 'GET', mode: asset ? 'cors' : 'navigate', url: origin + path },
    respondWith(task) { response = task; },
    waitUntil(task) { tasks.push(task); }
  });
  const result = await response;
  await Promise.all(tasks);
  return [result.status, await result.text()];
}

(async () => {
  for (const edition of ['', '/liquid-glass', '/no-glass']) {
    for (const asset of [false, true]) {
      for (const outage of ['open', 'read', 'write']) {
        assert.deepEqual(await request(edition, { asset, outage }), [200, 'network']);
      }
      assert.deepEqual(await request(edition, { asset, hit: true, disconnected: true }), [200, 'cached']);
    }
    assert.deepEqual(await request(edition, { hit: true, status: 503 }), [200, 'cached']);
    assert.deepEqual(await request(edition, { outage: 'read', status: 503 }), [503, 'network']);
    assert.deepEqual(await request(edition, { hit: true, status: 404 }), [404, 'network']);
  }
  console.log('PASS online assets and navigation during storage failures, offline hits, 503 and 404 across three editions');
})().catch(error => { console.error(error); process.exitCode = 1; });
