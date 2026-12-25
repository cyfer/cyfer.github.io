import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';
import worker from '../_transcribee/worker.mjs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const html = read('index.html');
const script = read('public/transcribee-links.js');
const origin = 'https://cyfertek.com';
const card = html.split('</article>')[0];
const destinations = ['artwork','learn_more','android','ios','instagram','tiktok','youtube'];

function simulate(navigator = {}, site = origin) {
  const links = {};
  const calls = [];
  for (const [tag, href, destination] of card.matchAll(/<a\s+href="([^"]+)"[^>]+data-transcribee="([^"]+)"[^>]*>/g)) {
    assert.match(tag, /target="_blank"/);
    assert.match(tag, /rel="noopener noreferrer"/);
    const link = new URL(href);
    link.dataset = {transcribee: destination};
    link.addEventListener = (name, callback) => { link[name] = callback; };
    links[destination] = link;
  }
  runInNewContext(script, {
    document: {querySelectorAll(selector) {
      assert.equal(selector, 'a[data-transcribee]');
      return Object.values(links);
    }},
    location: {origin: site, search: '?email=private'}, navigator, URLSearchParams,
    fetch: async (url, opts) => calls.push({url, ...opts}),
  });
  return {links, calls};
}

test('Transcribee profile links are accessible and scoped to the intended card', () => {
  assert.match(html, /<script defer src="\/public\/transcribee-links.js"><\/script>/);
  assert.match(card, /aria-label="Follow Transcribee"/);
  assert.equal(html.match(/data-transcribee=/g).length, 7);
  const {links} = simulate();
  assert.deepEqual(Object.keys(links), destinations);
  assert.equal(links.instagram.href, 'https://www.instagram.com/transcribeeapp/');
  assert.equal(links.tiktok.href, 'https://www.tiktok.com/@transcribee');
  assert.equal(links.youtube.href, 'https://www.youtube.com/@transcribeeapp');
  assert.equal(card.match(/aria-label="Transcribee on /g).length, 3);
  for (const [, path] of card.matchAll(/<img src="(\/sheepgate\/si[^"]+.svg)"/g)) {
    assert.ok(existsSync(new URL('..' + path, import.meta.url)));
  }
});

test('direct downloads and website referrals have separate campaign labels and safe fallbacks', () => {
  const {links} = simulate();
  const direct = simulate({doNotTrack:'1'}).links;
  for (const key of ['android','ios']) {
    const link = links[key], p = link.searchParams;
    assert.equal(link.origin + link.pathname, 'https://app.adjust.com/271r4iw0');
    assert.equal(p.get('campaign'), 'cyfertek_com');
    assert.equal(p.get('creative'), 'card_' + key);
    assert.equal(p.get('adgroup'), 'homepage');
    assert.equal(p.get('fallback'), direct[key].href);
    assert.equal(p.get('redirect_macos'), direct[key].href);
    assert.equal(p.get(key === 'ios' ? 'redirect_android' : 'redirect_ios'), direct[key].href);
    assert.ok(!p.has('redirect_' + key));
  }
  for (const key of ['artwork','learn_more']) {
    const link = links[key];
    assert.equal(link.origin, 'https://transcribee.app');
    assert.equal(link.searchParams.get('utm_source'), 'cyfertek');
    assert.equal(link.searchParams.get('utm_content'), key);
    assert.ok(!link.href.includes('private'));
  }
});

test('only trusted activations increment the selected counter, with no referrer or credentials', () => {
  const {links, calls} = simulate();
  for (const key of destinations) {
    const a = links[key];
    a.click({type:'click',button:0,isTrusted:false});
    a.click({type:'click',button:0,isTrusted:true,defaultPrevented:true});
    a.auxclick({type:'auxclick',button:2,isTrusted:true});
    assert.equal(calls.length, 0);
    for (const [type,button] of [['click',0],['auxclick',1]]) {
      a[type]({type,button,isTrusted:true});
      assert.deepEqual(calls.splice(0), [{
        url:'https://transcribee-cyfertek-counts.manolis-ace.workers.dev/' + key,
        method:'POST',credentials:'omit',keepalive:true,referrerPolicy:'no-referrer',
      }]);
    }
  }
});

test('privacy controls and previews keep untracked destinations', () => {
  for (const {links} of [simulate({doNotTrack:'1'}),simulate({globalPrivacyControl:true}),simulate({},'http://localhost')]) {
    assert.equal(links.android.host, 'play.google.com');
    assert.equal(links.ios.host, 'apps.apple.com');
    assert.equal(links.artwork.search, '');
    for (const link of Object.values(links)) assert.equal(link.click, undefined);
  }
});

test('the counter accepts only empty, fixed-label POSTs from Cyfertek', async () => {
  const calls = [];
  const env = {DB:{prepare:()=>({bind: label=>({run:()=>calls.push(label)})})}};
  const send = (path, method='POST', site=origin, body=null) =>
    worker.fetch(new Request('https://example.test/' + path,{method,headers:{origin:site},body}),env);
  for (const key of destinations) assert.equal((await send(key)).status,204);
  for (const path of ['ios?private=value','unknown','report','android/foo']) assert.equal((await send(path)).status,400);
  assert.equal((await send('ios','GET')).status,400);
  assert.equal((await send('ios','POST',origin,'private')).status,400);
  assert.equal((await send('ios','POST','https://other.test')).status,403);
  const probe = new Request('https://example.test/check', {
    method:'POST', headers:{origin, 'Content-Length':'0'}, body:'',
  });
  assert.equal((await worker.fetch(probe, env)).status,204);
  assert.deepEqual(calls, [...destinations, 'check']);
});
