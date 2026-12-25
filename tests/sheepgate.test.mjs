import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
const read = path => readFileSync(new URL(path, root), "utf8");
const home = read("index.html");

for (const [folder, heading] of [
  ["", "Player support"],
  ["privacy/", "Privacy Policy"],
  ["terms/", "Terms of Service"],
]) {
  const path = "/sheepgate/" + folder;
  test(heading + " is a public, linked static page", () => {
    const html = read("." + path + "index.html");
    assert.ok(home.includes('href="' + path + '"'));
    assert.ok(html.includes('<link rel="canonical" href="https://cyfertek.com' + path + '">'));
    if (folder) {
      assert.ok(html.includes("<h1>" + heading + "</h1>"));
      assert.ok(html.includes('href="' + path + '" aria-current="page"'));
      assert.doesNotMatch(html, /<script/i);
    } else {
      assert.match(html, /<h2 id="support"[^>]*>Player support<\/h2>/);
      assert.match(html, /<video controls playsinline muted/);
      assert.deepEqual(html.match(/<script[^>]*>/gi), ['<script defer src="/sheepgate/count.js">']);
    }
    assert.ok(html.includes('href="/sheepgate/#support"'));
    assert.match(html, /mailto:info@cyfertek\.com/);
    assert.doesNotMatch(html, /<iframe|<form/i);
    for (const [, link] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
      const [pathname, hash] = link.split("#");
      const target = "." + pathname + (pathname.endsWith("/") ? "index.html" : "");
      if (hash) assert.ok(read(target).includes('id="' + hash + '"'));
      assert.ok(existsSync(new URL(target, root)), "Broken internal link " + link);
    }
  });
}

test("Privacy explains the opt-out and the separate trophy services", () => {
  const html = read("sheepgate/privacy/index.html");
  for (const phrase of ["Game analytics is off by default", "Settings → Game analytics",
    "No analytics", "Google Analytics for Firebase", "Game Center", "Google Play Games",
    "right to object", "Limited Use", "deleting Play Games data"]) {
    assert.ok(html.includes(phrase), phrase);
  }
});

test("Privacy states the configured retention periods and how new activity affects them", () => {
  const html = read("sheepgate/privacy/index.html");
  assert.match(html, /individual gameplay events for 2 months/);
  assert.match(html, /user-level data[^.]*for 14 months/);
  assert.match(html, /Each new event restarts the 14-month period for that identifier/);
  assert.match(html, /does not extend the 2-month period for earlier events/);
});

test("Both Sheep Gate entries offer direct downloads and four profiles without JavaScript", () => {
  for (const html of [home.split('home-sheepgate">')[1].split('</article>')[0], read('sheepgate/index.html')]) {
    for (const url of ["instagram.com/sheepgategame/", "tiktok.com/@sheepgategame",
      "youtube.com/channel/UC38D1dfQwRPfwtEKTv-_2WQ", "facebook.com/profile.php?id=61597972891751",
      "id6846853765", "details?id=com.cyfertek.sheepgate"]) assert.ok(html.includes(url), url);
    assert.equal(html.match(/data-sheep-store=/g).length, 2);
  }
});
