import {test} from 'node:test';
import assert from 'node:assert/strict';
import worker from '../_counter/worker.mjs';

test('only fixed event labels from the site can change counts', async () => {
  const calls = [];
  const env = {DB: {prepare: () => ({bind: (...args) => ({run: () => calls.push(args)})})}};
  const post = (path, origin='https://cyfertek.com', method='POST') =>
    worker.fetch(new Request('https://example.test/' + path, {method, headers:{origin}}), env);
  for (const event of ['visit','ios','android','home_ios','home_android']) {
    assert.equal((await post('instagram/'+event)).status,204);
    assert.deepEqual(calls.at(-1),['instagram',event]);
  }
  for (const path of ['instagram/ios?secret=1','email/visit','instagram/other','report']) {
    assert.equal((await post(path)).status,400);
  }
  assert.equal((await post('instagram/ios','https://unrelated.test')).status,403);
  assert.equal((await post('instagram/ios',undefined,'GET')).status,400);
  assert.equal(calls.length,5);
});

import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const script = readFileSync(new URL('../sheepgate/count.js', import.meta.url), 'utf8');
test('campaign tags are filtered and opt-outs and direct support visits are respected', () => {
  function simulate(search, hash='', navigator={}) {
    const calls = [];
    runInNewContext(script, {
      document: {querySelector:()=>true, querySelectorAll:()=>[], visibilityState:'visible'},
      location:{search, hash}, URLSearchParams, navigator,
      fetch: async (url, opts) => {
        calls.push([new URL(url).pathname, opts.credentials, opts.referrerPolicy]);
      }
    });
    return calls;
  }
  assert.deepEqual(simulate('?utm_source=YouTube&other=secret'), [['/youtube/visit','omit','no-referrer']]);
  assert.equal(simulate('?utm_source=private')[0][0], '/untagged/visit');
  assert.deepEqual(simulate('', '#support'), []);
  assert.deepEqual(simulate('', '', {globalPrivacyControl:true}), []);
  assert.deepEqual(simulate('', '', {doNotTrack:'1'}), []);
});
