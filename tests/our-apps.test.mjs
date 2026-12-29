import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const projectFile = (path) => new URL(`../${path}`, import.meta.url);

test("App and marketplace assets are stored locally", () => {
  const pngAssets = [
    "public/transcribee.png",
    "public/interviewee.png",
    "public/google-play-badge.png",
  ];

  for (const asset of pngAssets) {
    assert.equal(existsSync(projectFile(asset)), true, `${asset} is missing`);
    assert.deepEqual(
      [...readFileSync(projectFile(asset)).subarray(0, 8)],
      [137, 80, 78, 71, 13, 10, 26, 10],
      `${asset} is not a PNG`,
    );
  }

  const appStoreBadge = projectFile("public/app-store-badge.svg");
  assert.equal(existsSync(appStoreBadge), true, "App Store badge is missing");
  assert.match(readFileSync(appStoreBadge, "utf8"), /<svg[\s>]/);
});

const html = readFileSync(projectFile("index.html"), "utf8");
const normalizedHtml = html.replace(/\s+/g, " ");
const transcribeeUrl = "https://transcribee.app";
const googlePlayUrl =
  "https://play.google.com/store/apps/details?id=com.cyfertek.aitranscribe";
const appStoreUrl =
  "https://apps.apple.com/gb/app/transcribee-speech-to-text/id6752488311";

const linkFor = (href) => {
  const escapedHref = href.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return (
    html.match(new RegExp(`<a[^>]*href="${escapedHref}"[^>]*>[\\s\\S]*?<\\/a>`))?.[0] ??
    ""
  );
};

test("Our Apps appears between the introduction and Services", () => {
  const introductionPosition = html.indexOf('class="home-description2"');
  const appsPosition = html.indexOf('class="home-apps"');
  const servicesPosition = html.indexOf('class="home-services"');

  assert.ok(introductionPosition >= 0, "Introduction is missing");
  assert.ok(appsPosition > introductionPosition, "Our Apps must follow the introduction");
  assert.ok(servicesPosition > appsPosition, "Our Apps must precede Services");
  assert.match(html, /<section class="home-apps" aria-labelledby="our-apps-title">/);
  assert.match(html, /<article class="home-app-card">/);
});

test("homepage referral URLs declare the clean Cyfertek URL as their only canonical", () => {
  const head = html.match(/<head>([\s\S]*?)<\/head>/i)[1];
  const canonicals = head.match(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi) ?? [];
  assert.equal(canonicals.length, 1);
  assert.match(canonicals[0], /\bhref=["']https:\/\/cyfertek\.com\/["']/);
});

test("the page requests the current version of the home-page stylesheet", () => {
  const currentCss = readFileSync(projectFile("index.css"));
  const cssVersion = createHash("sha256").update(currentCss).digest("hex").slice(0, 8);

  assert.match(
    html,
    new RegExp(`<link href="\\.\\/index\\.css\\?v=${cssVersion}" rel="stylesheet" \\/>`),
  );
});

test("Transcribee uses the approved copy and feature highlights", () => {
  const requiredCopy = [
    "Our apps",
    "Transcribee",
    "AI transcription that keeps up with you.",
    "Turn audio and video into accurate transcripts and useful summaries in more than 90 languages.",
    "AI transcripts &amp; summaries",
    "90+ languages",
    "Live transcription &amp; translation",
    "60 free minutes",
  ];

  for (const copy of requiredCopy) {
    assert.ok(normalizedHtml.includes(copy), `Missing copy: ${copy}`);
  }

  assert.ok(!html.includes("More apps coming soon"));
  assert.match(html, /src="public\/transcribee\.png"\s+alt="Transcribee logo"/);
});

test("Transcribee artwork and Learn more link to its website", () => {
  const escapedUrl = transcribeeUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const landingLinks = [
    ...html.matchAll(new RegExp(`<a[^>]*href="${escapedUrl}"[^>]*>[\\s\\S]*?<\\/a>`, "g")),
  ].map(([link]) => link);

  assert.equal(landingLinks.length, 2, "Expected exactly two Transcribee website links");

  const artworkLink = landingLinks.find((link) =>
    link.includes('class="home-app-artwork-link"'),
  );
  const learnMoreLink = landingLinks.find((link) =>
    link.includes('class="home-app-learn-more"'),
  );

  assert.notEqual(artworkLink, undefined, "Transcribee artwork link is missing");
  assert.notEqual(learnMoreLink, undefined, "Transcribee Learn more link is missing");

  for (const link of landingLinks) {
    assert.match(link, /target="_blank"/);
    assert.match(link, /rel="noopener noreferrer"/);
  }

  assert.match(artworkLink, /aria-label="Visit the Transcribee website"/);
  assert.match(artworkLink, /src="public\/transcribee\.png"/);
  assert.match(learnMoreLink, />\s*Learn more\s*<\/a>/);
});

test("Marketplace links are external, safe, and accessible", () => {
  const googleLink = linkFor(googlePlayUrl);
  const appleLink = linkFor(appStoreUrl);

  for (const [name, link] of [
    ["Google Play", googleLink],
    ["App Store", appleLink],
  ]) {
    assert.notEqual(link, "", `${name} link is missing`);
    assert.match(link, /target="_blank"/);
    assert.match(link, /rel="noopener noreferrer"/);
    assert.match(link, new RegExp(`aria-label="[^"]*${name}[^"]*"`));
  }

  assert.match(googleLink, /src="public\/google-play-badge\.png"/);
  assert.match(appleLink, /src="public\/app-store-badge\.svg"/);
});

test("Interviewee offers Google Play as its only store", () => {
  const card = html.split("<article ").find(part => part.includes(">Interviewee</h3>"))?.split("</article>")[0];
  assert.ok(card);
  assert.ok(card.includes('src="public/interviewee.png"'));
  assert.ok(card.includes('href="https://interviewee.app"'));
  const link = linkFor("https://play.google.com/store/apps/details?id=com.cyfertek.interviewee");
  assert.ok(link && card.includes(link));
  assert.ok(link.includes('aria-label="Get Interviewee on Google Play"'));
  assert.ok(link.includes('src="public/google-play-badge.png"'));
  assert.doesNotMatch(card, /apps\.apple\.com|app-store-badge/);
});

test("Interviewee links to its own social profiles with accessible labels", () => {
  const card = html.split("<article ").find(part => part.includes(">Interviewee</h3>"))?.split("</article>")[0];
  assert.match(card, /aria-label="Follow Interviewee"/);
  for (const [platform, href] of [
    ["Instagram", "https://www.instagram.com/getinterviewee/"],
    ["TikTok", "https://www.tiktok.com/@intervieweeapp"],
    ["YouTube", "https://www.youtube.com/@getinterviewee"],
  ]) {
    const link = linkFor(href);
    assert.ok(link && card.includes(link), platform);
    assert.ok(link.includes('aria-label="Interviewee on ' + platform + '"'));
    assert.match(link, /target="_blank"/);
    assert.match(link, /rel="noopener noreferrer"/);
    assert.doesNotMatch(link, /data-transcribee/);
  }
});

test("Sheep Gate links to both stores with matching badges", () => {
  const card = html.split('class="home-app-card home-sheepgate">')[1]?.split("</article>")[0];
  const play = linkFor("https://play.google.com/store/apps/details?id=com.cyfertek.sheepgate");
  assert.ok(play && card?.includes(play));
  assert.ok(play.includes('aria-label="Get Sheep Gate on Google Play"'));
  assert.ok(play.includes('src="public/google-play-badge.png"'));
  assert.ok(play.includes('rel="noopener noreferrer"'));

  const link = linkFor("https://apps.apple.com/us/app/sheep-gate-flock-puzzles/id6846853765");
  assert.ok(link && card?.includes(link));
  assert.ok(link.includes('aria-label="Download Sheep Gate on the App Store"'));
  assert.ok(link.includes('src="public/app-store-badge.svg"'));
  assert.ok(link.includes('rel="noopener noreferrer"'));
});

const css = readFileSync(projectFile("index.css"), "utf8");

test("homepage navigation points to real sections and a contact address", () => {
  for (const id of ["our-apps-title", "services", "contact"]) {
    assert.ok(html.includes(`href="#${id}"`));
    assert.ok(html.includes(`id="${id}"`));
  }
  assert.ok(html.includes('href="mailto:info@cyfertek.com"'));
});

test("all app cards use compact square icons", () => {
  assert.equal(html.match(/class="home-app-image"/g)?.length, 3);
  assert.ok(html.includes('src="/sheepgate/icon.png"'));
  assert.ok(existsSync(projectFile("sheepgate/icon.png")));
  assert.match(css, /\.home-app-image\s*\{[^}]*width: 72px;[^}]*height: 72px;/);
});

test("the homepage scales down to one column on small screens", () => {
  const [desktop, mobile] = css.split("@media (max-width: 48rem)");
  assert.match(desktop, /h1\s*\{[^}]*font-size: clamp\(2rem, 5vw, 3rem\)/);
  assert.match(desktop, /\.home-apps-grid[^{]*\{[^}]*grid-template-columns: repeat\(2,/);
  assert.match(mobile, /\.home-apps-grid[^{]*\{[^}]*grid-template-columns: 1fr;/);
  assert.match(mobile, /\.home-app-image\s*\{[^}]*width: 56px;[^}]*height: 56px;/);
  assert.match(css, /a:focus-visible\s*\{[^}]*outline: 3px solid/);
  assert.match(css, /\.home-app-links\s*\{[^}]*flex-wrap: wrap;/);
});
