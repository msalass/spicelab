"use strict";

const { describe, it, before } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ROOT = path.join(__dirname, "..");

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), "utf8");
}

function extractJsonLd(html) {
  const blocks = [];
  const re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  let match;
  while ((match = re.exec(html))) {
    blocks.push(JSON.parse(match[1]));
  }
  return blocks;
}

describe("bilingual science journal build", () => {
  before(() => {
    const result = spawnSync(process.execPath, ["scripts/build-blog.mjs"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    assert.equal(result.status, 0, result.stderr || result.stdout);
  });

  it("builds ES and EN indexes, articles, feeds, and newsletter pages", () => {
    const manifest = JSON.parse(read("content/blog/manifest.json"));
    assert.equal(manifest.articles.length, 7);
    assert.ok(fs.existsSync(path.join(ROOT, "bitacora/index.html")));
    assert.ok(fs.existsSync(path.join(ROOT, "en/journal/index.html")));
    assert.ok(fs.existsSync(path.join(ROOT, "bitacora/feed.xml")));
    assert.ok(fs.existsSync(path.join(ROOT, "en/journal/feed.xml")));
    assert.equal(fs.existsSync(path.join(ROOT, "blog")), false);
    assert.equal(fs.existsSync(path.join(ROOT, "en/blog")), false);
    assert.ok(fs.existsSync(path.join(ROOT, "newsletter/index.html")));
    assert.ok(fs.existsSync(path.join(ROOT, "en/newsletter/index.html")));

    for (const article of manifest.articles) {
      const esHtml = read(`bitacora/${article.es.slug}/index.html`);
      const enHtml = read(`en/journal/${article.en.slug}/index.html`);
      assert.match(esHtml, /Bitácora/);
      assert.match(enHtml, /Journal/);
      assert.doesNotMatch(esHtml, />Blog</);
      assert.doesNotMatch(enHtml, />Blog</);
      assert.match(esHtml, /class="direct-answer"/);
      assert.match(enHtml, /class="direct-answer"/);
      assert.match(esHtml, /hreflang="es-CL"/);
      assert.match(esHtml, new RegExp(article.en.url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
      assert.match(enHtml, new RegExp(article.es.url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
      assert.match(esHtml, /application\/rss\+xml/);
      assert.match(esHtml, /data-netlify="true"/);
      assert.match(esHtml, /name="newsletter-ciencia"/);
      assert.match(enHtml, /name="science-newsletter"/);

      const esLd = extractJsonLd(esHtml);
      const types = esLd.map((block) => block["@type"]);
      assert.ok(types.includes("Article"));
      assert.ok(types.includes("FAQPage"));
      const faq = esLd.find((block) => block["@type"] === "FAQPage");
      assert.equal(faq.mainEntity.length, article.es.faq.length);
      for (const item of article.es.faq) {
        assert.match(esHtml, new RegExp(item.question.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
      }
    }
  });

  it("writes a sitemap of live URLs without outdated /about/ or /es/ entries", () => {
    const sitemap = read("sitemap.xml");
    assert.match(sitemap, /https:\/\/spicelab.cl\/bitacora\//);
    assert.match(sitemap, /https:\/\/spicelab.cl\/en\/journal\//);
    assert.doesNotMatch(sitemap, /https:\/\/spicelab.cl\/blog\//);
    assert.doesNotMatch(sitemap, /https:\/\/spicelab.cl\/en\/blog\//);
    assert.match(sitemap, /https:\/\/spicelab.cl\/acerca-de\//);
    assert.doesNotMatch(sitemap, /https:\/\/spicelab.cl\/about\//);
    assert.doesNotMatch(sitemap, /https:\/\/spicelab.cl\/es\//);
    assert.doesNotMatch(sitemap, /https:\/\/spicelab.cl\/services\//);
  });
});
