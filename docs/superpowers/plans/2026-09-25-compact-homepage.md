# Compact Homepage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reduce desktop typography and vertical whitespace across the Cyfertek homepage while preserving current mobile typography and tightening only mobile spacing.

**Architecture:** Keep the change isolated to homepage selectors in `index.css`; do not alter global spacing tokens or the 404 page. Extend the existing dependency-free Node test suite with declaration-level CSS checks, then derive the homepage stylesheet query parameter from the final CSS content hash to prevent stale deployments.

**Tech Stack:** HTML5, CSS3, Node.js built-in test runner, Chrome headless rendering

## Global Constraints

- Modify only `index.css`, `index.html`, and `tests/our-apps.test.mjs`.
- Leave `style.css`, `404.css`, `404.html`, component files, content, links, images, navigation behaviour, and JavaScript unchanged.
- Preserve the existing breakpoint boundaries at 991px, 767px, and 479px.
- Preserve current mobile typography; reduce only mobile vertical spacing.
- Preserve page order, colours, borders, card structure, footer image dimensions, and responsive structure.
- Keep the stylesheet query parameter synchronized with the first eight characters of the SHA-256 hash of `index.css`.
- Do not stage `.DS_Store`, `.superpowers/`, `docs/superpowers/plans/`, `node_modules/`, or `package-lock.json` unless the user separately requests them.

## File Structure

- Modify `index.css`: define the approved desktop type/spacing scale and mobile spacing overrides.
- Modify `tests/our-apps.test.mjs`: verify exact compact desktop declarations, preserved mobile typography, tightened mobile spacing, and content-derived CSS cache versioning.
- Modify `index.html`: update only the `index.css` query parameter after all CSS changes are complete.

---

### Task 1: Compact the Desktop Homepage

**Files:**
- Modify: `tests/our-apps.test.mjs`
- Modify: `index.css:105-512`

**Interfaces:**
- Consumes: Existing homepage selectors and the approved desktop values from `docs/superpowers/specs/2026-09-25-compact-homepage-design.md`.
- Produces: A compact desktop scale above 991px; Task 2 relies on these base declarations and overrides only mobile spacing/type preservation.

- [ ] **Step 1: Add CSS declaration helpers and a failing desktop-scale test**

Immediately after `const css = readFileSync(projectFile("index.css"), "utf8");` in `tests/our-apps.test.mjs`, add:

```js
const ruleBody = (selector, startAt = 0) => {
  const selectorPosition = css.indexOf(selector, startAt);
  assert.ok(selectorPosition >= 0, `Missing CSS selector: ${selector}`);

  const bodyStart = css.indexOf("{", selectorPosition) + 1;
  return css.slice(bodyStart, css.indexOf("}", bodyStart));
};

const assertDeclarations = (selector, declarations, startAt = 0) => {
  const body = ruleBody(selector, startAt);

  for (const declaration of declarations) {
    assert.ok(body.includes(declaration), `${selector} is missing ${declaration}`);
  }
};

test("desktop homepage uses the approved compact scale", () => {
  assertDeclarations(".service-service {", [
    "gap: var(--dl-space-space-oneandhalfunits);",
    "padding-bottom: var(--dl-space-space-twounits);",
  ]);
  assertDeclarations(".service-title {", ["font-size: 30px;", "line-height: 30px;"]);
  assertDeclarations(".service-description {", ["font-size: 16px;", "line-height: 28px;"]);
  assertDeclarations(".service-service1 {", [
    "gap: var(--dl-space-space-oneandhalfunits);",
    "padding-bottom: var(--dl-space-space-twounits);",
  ]);
  assertDeclarations(".service-title1 {", ["font-size: 30px;", "line-height: 30px;"]);
  assertDeclarations(".service-description1 {", ["font-size: 16px;", "line-height: 28px;"]);
  assertDeclarations(".home-navbar-interactive {", ["padding-top: 20px;"]);
  assertDeclarations(".home-header2 {", ["padding-top: 64px;", "padding-bottom: 96px;"]);
  assertDeclarations(".home-title1 {", ["font-size: 88px;", "line-height: 82px;"]);
  assertDeclarations(".home-description1 {", ["font-size: 20px;", "line-height: 30px;"]);
  assertDeclarations(".home-description2 {", [
    "margin-top: var(--dl-space-space-threeunits);",
    "padding-top: var(--dl-space-space-threeunits);",
    "padding-bottom: 72px;",
  ]);
  assertDeclarations(".home-text8 {", ["font-size: 24px;", "line-height: 36px;"]);
  assertDeclarations(".home-apps {", [
    "gap: var(--dl-space-space-threeunits);",
    "padding-top: 72px;",
    "padding-bottom: 72px;",
  ]);
  assertDeclarations(".home-apps-header {", ["padding-bottom: var(--dl-space-space-twounits);"]);
  assertDeclarations(".home-apps .heading,", ["font-size: 56px;", "line-height: 52px;"]);
  assertDeclarations(".home-app-artwork {", [
    "min-height: 380px;",
    "padding: var(--dl-space-space-twounits);",
  ]);
  assertDeclarations(".home-app-details {", ["gap: 24px;", "padding: 40px;"]);
  assertDeclarations(".home-app-name {", ["font-size: 30px;", "line-height: 30px;"]);
  assertDeclarations(".home-app-lead {", ["font-size: 24px;", "line-height: 32px;"]);
  assertDeclarations(".home-app-description {", ["font-size: 16px;", "line-height: 26px;"]);
  assertDeclarations(".home-app-feature {", ["font-size: 14px;", "line-height: 21px;"]);
  assertDeclarations(".home-store-badge {", ["height: 46px;"]);
  assertDeclarations(".home-services {", [
    "gap: var(--dl-space-space-threeunits);",
    "padding-top: 72px;",
    "padding-bottom: 72px;",
  ]);
  assertDeclarations(".home-header3 {", ["padding-bottom: var(--dl-space-space-twounits);"]);
  assertDeclarations(".home-information {", [
    "padding-top: var(--dl-space-space-threeunits);",
    "padding-bottom: var(--dl-space-space-threeunits);",
  ]);
  assertDeclarations(".home-logo3 {", ["width: 72px;", "height: 72px;"]);
  assertDeclarations(".home-value {", ["font-size: 24px;", "line-height: 36px;"]);
});
```

- [ ] **Step 2: Run the test to verify it fails for the existing large scale**

Run: `npm test`

Expected: FAIL in `desktop homepage uses the approved compact scale`, first reporting that `.service-service {` is missing `gap: var(--dl-space-space-oneandhalfunits);`.

- [ ] **Step 3: Apply the approved desktop service, hero, and introduction values**

Make these exact declaration changes in the existing rules in `index.css`:

```css
.service-service,
.service-service1 {
  gap: var(--dl-space-space-oneandhalfunits);
  padding-bottom: var(--dl-space-space-twounits);
}
.service-title,
.service-title1 {
  font-size: 30px;
  line-height: 30px;
}
.service-description,
.service-description1 {
  font-size: 16px;
  line-height: 28px;
}
.home-navbar-interactive {
  padding-top: 20px;
}
.home-header2 {
  padding-top: 64px;
  padding-bottom: 96px;
}
.home-title1 {
  font-size: 88px;
  line-height: 82px;
}
.home-description1 {
  font-size: 20px;
  line-height: 30px;
}
.home-description2 {
  margin-top: var(--dl-space-space-threeunits);
  padding-top: var(--dl-space-space-threeunits);
  padding-bottom: 72px;
}
.home-text8 {
  font-size: 24px;
  line-height: 36px;
}
```

Retain every declaration not listed above in its existing rule. Do not merge the generated duplicate service classes; change the matching declarations in each existing rule.

- [ ] **Step 4: Apply the approved desktop section and app-card values**

Change the matching declarations in `index.css` and add the scoped heading rule immediately after `.home-apps-header`:

```css
.home-apps {
  gap: var(--dl-space-space-threeunits);
  padding-top: 72px;
  padding-bottom: 72px;
}
.home-apps-header {
  padding-bottom: var(--dl-space-space-twounits);
}
.home-apps .heading,
.home-services .heading {
  font-size: 56px;
  line-height: 52px;
}
.home-app-artwork {
  min-height: 380px;
  padding: var(--dl-space-space-twounits);
}
.home-app-details {
  gap: 24px;
  padding: 40px;
}
.home-app-name {
  font-size: 30px;
  line-height: 30px;
}
.home-app-lead {
  font-size: 24px;
  line-height: 32px;
}
.home-app-description {
  font-size: 16px;
  line-height: 26px;
}
.home-app-feature {
  font-size: 14px;
  line-height: 21px;
}
.home-store-badge {
  height: 46px;
}
.home-services {
  gap: var(--dl-space-space-threeunits);
  padding-top: 72px;
  padding-bottom: 72px;
}
.home-header3 {
  padding-bottom: var(--dl-space-space-twounits);
}
```

Retain every declaration not listed above in its existing rule.

- [ ] **Step 5: Apply the approved desktop footer values**

Change the matching declarations in `index.css`:

```css
.home-information {
  padding-top: var(--dl-space-space-threeunits);
  padding-bottom: var(--dl-space-space-threeunits);
}
.home-logo3 {
  width: 72px;
  height: 72px;
}
.home-value {
  font-size: 24px;
  line-height: 36px;
}
```

Retain every declaration not listed above in its existing rule.

- [ ] **Step 6: Run the full test suite**

Run: `npm test`

Expected: PASS with `7` tests and `0` failures.

- [ ] **Step 7: Commit the desktop scale**

```bash
git add index.css tests/our-apps.test.mjs
git commit -m "Compact desktop homepage scale"
```

---

### Task 2: Tighten Mobile Spacing Without Shrinking Type

**Files:**
- Modify: `tests/our-apps.test.mjs`
- Modify: `index.css:513-704`

**Interfaces:**
- Consumes: Compact desktop base declarations from Task 1 and existing media-query typography.
- Produces: Exact 991px and 767px overrides that restore existing mobile type sizes while tightening vertical whitespace.

- [ ] **Step 1: Add a failing mobile-scale test**

Append this test to `tests/our-apps.test.mjs`:

```js
test("mobile keeps its typography and uses tighter vertical spacing", () => {
  const firstServiceTablet = css.indexOf("@media(max-width: 991px)");
  const secondServiceTablet = css.indexOf("@media(max-width: 991px)", firstServiceTablet + 1);
  const tablet = css.indexOf("@media(max-width: 991px)", css.indexOf(".home-container"));
  const mobile = css.indexOf("@media(max-width: 767px)");

  assert.ok(firstServiceTablet >= 0, "Missing first service 991px media query");
  assert.ok(secondServiceTablet >= 0, "Missing second service 991px media query");
  assert.ok(tablet >= 0, "Missing homepage 991px media query");
  assert.ok(mobile >= 0, "Missing 767px media query");

  assertDeclarations(".home-header2 {", ["padding-bottom: 64px;"], tablet);
  assertDeclarations(".home-title1 {", ["font-size: 40px;", "line-height: 36px;"], tablet);
  assertDeclarations(".home-description1 {", ["font-size: 16px;", "line-height: 24px;"], tablet);
  assertDeclarations(".home-description2 {", [
    "margin-top: var(--dl-space-space-twounits);",
    "padding-top: var(--dl-space-space-twounits);",
    "padding-bottom: var(--dl-space-space-threeunits);",
  ], tablet);
  assertDeclarations(".home-text8 {", ["font-size: 18px;", "line-height: 27px;"], tablet);
  assertDeclarations(".home-apps {", [
    "gap: var(--dl-space-space-twounits);",
    "padding-bottom: 40px;",
  ], tablet);
  assertDeclarations(".home-apps-header {", [
    "padding-top: var(--dl-space-space-twounits);",
    "padding-bottom: var(--dl-space-space-unit);",
  ], tablet);
  assertDeclarations(".home-apps .heading,", ["font-size: 30px;", "line-height: 27px;"], tablet);
  assertDeclarations(".home-app-artwork,", ["padding: var(--dl-space-space-oneandhalfunits);"], tablet);
  assertDeclarations(".home-app-name {", ["font-size: 24px;", "line-height: 24px;"], tablet);
  assertDeclarations(".home-app-lead {", ["font-size: 24px;", "line-height: 32px;"], tablet);
  assertDeclarations(".home-app-description {", ["font-size: 16px;", "line-height: 24px;"], tablet);
  assertDeclarations(".home-app-feature {", ["font-size: 14px;", "line-height: 21px;"], tablet);
  assertDeclarations(".home-store-badge {", ["height: 54px;"], tablet);
  assertDeclarations(".home-services {", [
    "gap: var(--dl-space-space-twounits);",
    "padding-bottom: 40px;",
  ], tablet);
  assertDeclarations(".home-header3 {", [
    "padding-top: var(--dl-space-space-twounits);",
    "padding-bottom: var(--dl-space-space-unit);",
  ], tablet);
  assertDeclarations(".home-information {", [
    "padding-top: var(--dl-space-space-twounits);",
    "padding-bottom: var(--dl-space-space-twounits);",
  ], tablet);
  assertDeclarations(".service-title {", ["font-size: 18px;", "line-height: 16px;"], firstServiceTablet);
  assertDeclarations(".service-description {", ["font-size: 14px;", "line-height: 21px;"], firstServiceTablet);
  assertDeclarations(".service-title1 {", ["font-size: 18px;", "line-height: 16px;"], secondServiceTablet);
  assertDeclarations(".service-description1 {", ["font-size: 14px;", "line-height: 21px;"], secondServiceTablet);
  assertDeclarations(".home-header2 {", ["padding-bottom: 64px;"], mobile);
  assertDeclarations(".home-store-badge {", ["height: 48px;"], mobile);
});
```

- [ ] **Step 2: Run the test to verify it fails on current mobile spacing**

Run: `npm test`

Expected: FAIL in `mobile keeps its typography and uses tighter vertical spacing`, first reporting that the 991px `.home-header2` rule is missing `padding-bottom: 64px;`.

- [ ] **Step 3: Replace the 991px spacing overrides and restore scoped heading/badge sizes**

Inside the homepage `@media(max-width: 991px)` block, use these exact declarations in the existing matching rules:

```css
  .home-header2 {
    padding-bottom: 64px;
  }
  .home-description2 {
    margin-top: var(--dl-space-space-twounits);
    padding-top: var(--dl-space-space-twounits);
    padding-bottom: var(--dl-space-space-threeunits);
  }
  .home-apps {
    gap: var(--dl-space-space-twounits);
    padding-top: 0;
    padding-bottom: 40px;
  }
  .home-apps-header {
    padding-top: var(--dl-space-space-twounits);
    padding-bottom: var(--dl-space-space-unit);
  }
  .home-apps .heading,
  .home-services .heading {
    font-size: 30px;
    line-height: 27px;
  }
  .home-app-artwork,
  .home-app-details {
    padding: var(--dl-space-space-oneandhalfunits);
  }
  .home-store-badge {
    height: 54px;
  }
  .home-services {
    gap: var(--dl-space-space-twounits);
    padding-top: 0;
    padding-bottom: 40px;
  }
  .home-header3 {
    padding-top: var(--dl-space-space-twounits);
    padding-bottom: var(--dl-space-space-unit);
  }
  .home-information {
    padding-top: var(--dl-space-space-twounits);
    padding-bottom: var(--dl-space-space-twounits);
  }
```

Retain the existing mobile type declarations for `.home-title1`, `.home-description1`, `.home-text8`, `.home-app-name`, `.home-app-lead`, `.home-app-description`, `.home-app-feature`, service titles, and service descriptions.

- [ ] **Step 4: Set the 767px hero spacing while preserving the badge size**

Inside `@media(max-width: 767px)`, use:

```css
  .home-header2 {
    padding-bottom: 64px;
  }
  .home-store-badge {
    height: 48px;
  }
```

Keep the existing one-column feature rule. The app artwork/details padding now comes from the 991px block, so remove the duplicate 767px padding rule.

- [ ] **Step 5: Run the full test suite and whitespace check**

Run: `npm test && git diff --check`

Expected: PASS with `8` tests, `0` failures, and no whitespace errors.

- [ ] **Step 6: Commit the mobile rhythm**

```bash
git add index.css tests/our-apps.test.mjs
git commit -m "Tighten mobile homepage spacing"
```

---

### Task 3: Synchronize the CSS Cache Version and Verify Rendering

**Files:**
- Modify: `tests/our-apps.test.mjs`
- Modify: `index.html:51`

**Interfaces:**
- Consumes: Final `index.css` bytes from Tasks 1 and 2.
- Produces: A content-derived eight-character CSS version in `index.html` and a regression test that fails whenever CSS changes without a matching cache update.

- [ ] **Step 1: Replace the hard-coded cache test with a failing content-derived test**

Add this import at the top of `tests/our-apps.test.mjs`:

```js
import { createHash } from "node:crypto";
```

Replace the existing `the page requests the current version of the home-page stylesheet` test with:

```js
test("the page requests the current version of the home-page stylesheet", () => {
  const currentCss = readFileSync(projectFile("index.css"));
  const cssVersion = createHash("sha256").update(currentCss).digest("hex").slice(0, 8);

  assert.match(
    html,
    new RegExp(`<link href="\\.\\/index\\.css\\?v=${cssVersion}" rel="stylesheet" \\/>`),
  );
});
```

- [ ] **Step 2: Run the test to verify the old version is rejected**

Run: `npm test`

Expected: FAIL only in `the page requests the current version of the home-page stylesheet` because `index.html` still contains `v=83112c5d` while `index.css` now has different content.

- [ ] **Step 3: Calculate and apply the final stylesheet version**

Run this exact command to replace any existing eight-character hexadecimal version with the current CSS hash:

```bash
CSS_VERSION="$(shasum -a 256 index.css | cut -c 1-8)" && CSS_VERSION="$CSS_VERSION" perl -0pi -e 's/index\.css\?v=[0-9a-f]{8}/"index.css?v=" . $ENV{CSS_VERSION}/e' index.html
```

Then run `shasum -a 256 index.css` and inspect `index.html` to confirm its query parameter equals the first eight hash characters.

- [ ] **Step 4: Run final automated verification**

Run: `npm test && git diff --check`

Expected: PASS with `8` tests, `0` failures, and no whitespace errors.

- [ ] **Step 5: Render and inspect the compact homepage**

Run `python3 -m http.server 8000`, then use installed Chrome headless to capture the page at 1280px, 991px, 767px, and 500px (the minimum viewport width supported by this Chrome build).

Verify these outcomes:

- At 1280px, the hero title is clearly smaller, all sections are visibly shorter, and the app card remains two columns.
- At 991px, current mobile typography is restored and the app card stacks into one column.
- At 767px, current mobile typography remains readable, features use one column, and vertical section gaps are reduced.
- At 500px, no content, badges, or footer elements overflow horizontally.
- The footer image retains its previous dimensions and layout.
- `404.html` and `404.css` have no git diff.

- [ ] **Step 6: Commit the cache version and regression test**

```bash
git add index.html tests/our-apps.test.mjs
git commit -m "Version compact homepage styles"
```
