#!/usr/bin/env node
/**
 * Build the bilingual SPICe Lab science blog from Markdown + manifest.json.
 * Generates static HTML, RSS feeds, newsletter pages, and sitemap.xml.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SITE = "https://spicelab.cl";
const MANIFEST_PATH = path.join(ROOT, "content/blog/manifest.json");
const AGRO_READING_PATH = path.join(ROOT, "content/blog/agro-reading.json");
const AGRO_READING = JSON.parse(fs.readFileSync(AGRO_READING_PATH, "utf8"));

const RELATED = {
  "01": ["04", "05"],
  "02": ["05", "04"],
  "03": ["07", "06"],
  "04": ["01", "05"],
  "05": ["02", "04"],
  "06": ["07", "03"],
  "07": ["06", "03"],
};

const I18N = {
  es: {
    lang: "es",
    htmlLang: "es-CL",
    locale: "es_CL",
    localeAlt: "en_US",
    home: "/",
    blog: "/bitacora/",
    blogEn: "/en/journal/",
    feed: "/bitacora/feed.xml",
    newsletter: "/newsletter/",
    newsletterThanks: "/newsletter/gracias/",
    formName: "newsletter-ciencia",
    nav: [
      ["/", "Inicio"],
      ["/acerca-de/", "Acerca de"],
      ["/equipo/", "Equipo"],
      ["/servicios/", "Servicios"],
    ],
    agroLabel: "SPICe Agro &#8599;",
    agroItems: [
      ["https://agro.spicelab.cl/seminario-suelo-vivo.html", "Suelo Vivo — Seminario"],
      ["https://agro.spicelab.cl/huerto-rentable.html", "Huerto Rentable"],
      ["https://agro.spicelab.cl/seminarios.html", "Seminarios"],
      ["https://agro.spicelab.cl/herramientas.html", "Herramientas"],
    ],
    afterAgro: [
      ["/proyectos/", "Proyectos"],
      ["/muestras/", "Muestras"],
      ["/bitacora/", "Bitácora"],
      ["/contacto/", "Contacto"],
    ],
    langSwitchCurrent: "ES",
    langSwitchOther: "EN",
    menuAria: "Abrir menú",
    blogTitle: "Bitácora científica",
    pageTitle: "Bitácora — SPICe Lab",
    navLabel: "Bitácora",
    blogLead:
      "Análisis de geoquímica, agua, minería y clima en Chile, con fuentes oficiales y literatura revisada por pares.",
    readMore: "Leer artículo →",
    directLabel: "Respuesta directa",
    faqHeading: "Preguntas frecuentes",
    refsHeading: "Referencias",
    relatedHeading: "Artículos relacionados",
    servicesHref: "/servicios/",
    servicesLabel: "Ver servicios",
    contactHref: "/contacto/",
    contactLabel: "Contactar a SPICe Lab",
    ctaText:
      "SPICe Lab diseña muestreos, coordina análisis con laboratorios internacionales colaboradores e interpreta datos geoquímicos e isotópicos. No operamos un laboratorio propio de suelos ni de U-Th.",
    newsletterTitle: "Newsletter científico",
    newsletterLead:
      "Un correo al mes con análisis de geoquímica, agua y clima en Chile. Independiente del newsletter de SPICe Agro.",
    nameLabel: "Nombre",
    emailLabel: "Correo electrónico",
    submitLabel: "Suscribirme",
    honeypotLabel: "No llenar este campo",
    newsletterPageTitle: "Newsletter científico de SPICe Lab",
    newsletterPageLead:
      "Suscríbete al newsletter de ciencia de SPICe Lab. Recibirás análisis claros sobre agua, minería, suelos y clima en Chile.",
    thanksTitle: "Gracias por suscribirte",
    thanksLead: "Tu correo quedó registrado en el newsletter científico de SPICe Lab.",
    backToBlog: "Volver a la bitácora",
    waText: "Hola%20SPICe%20Lab%2C%20me%20gustar%C3%ADa%20consultar%20sobre%20sus%20servicios.",
    waAria: "Contáctanos por WhatsApp",
    footerLegal:
      "South Pacific Isotope Centre SpA · Lanco, Región de Los Ríos, Chile",
    rssTitle: "SPICe Lab — Bitácora científica",
    rssDesc: "Artículos de geoquímica, agua, minería y clima en Chile.",
  },
  en: {
    lang: "en",
    htmlLang: "en",
    locale: "en_US",
    localeAlt: "es_CL",
    home: "/en/",
    blog: "/en/journal/",
    blogEn: "/en/journal/",
    feed: "/en/journal/feed.xml",
    newsletter: "/en/newsletter/",
    newsletterThanks: "/en/newsletter/thanks/",
    formName: "science-newsletter",
    nav: [
      ["/en/", "Home"],
      ["/en/about/", "About"],
      ["/en/team/", "Team"],
      ["/en/services/", "Services"],
    ],
    agroLabel: "SPICe Agro &#8599;",
    agroItems: [
      ["https://agro.spicelab.cl/seminario-suelo-vivo.html", "Suelo Vivo — Seminar"],
      ["https://agro.spicelab.cl/huerto-rentable.html", "Profitable Garden"],
      ["https://agro.spicelab.cl/seminarios.html", "Seminars"],
      ["https://agro.spicelab.cl/herramientas.html", "Tools"],
    ],
    afterAgro: [
      ["/en/projects/", "Projects"],
      ["/en/samples/", "Samples"],
      ["/en/journal/", "Journal"],
      ["/en/contact/", "Contact"],
    ],
    langSwitchCurrent: "EN",
    langSwitchOther: "ES",
    menuAria: "Open menu",
    blogTitle: "SPICe Lab Science Journal",
    pageTitle: "Journal — SPICe Lab",
    navLabel: "Journal",
    blogLead:
      "Geochemistry, water, mining, and climate explainers for Chile, grounded in official sources and peer-reviewed literature.",
    readMore: "Read article →",
    directLabel: "Direct answer",
    faqHeading: "Frequently asked questions",
    refsHeading: "References",
    relatedHeading: "Related articles",
    servicesHref: "/en/services/",
    servicesLabel: "View services",
    contactHref: "/en/contact/",
    contactLabel: "Contact SPICe Lab",
    ctaText:
      "SPICe Lab designs sampling, coordinates analyses with collaborating international laboratories, and interprets geochemical and isotopic data. We do not operate an in-house soil or U-Th laboratory.",
    newsletterTitle: "Science newsletter",
    newsletterLead:
      "A monthly email with geochemistry, water, and climate analysis for Chile. Separate from the SPICe Agro newsletter.",
    nameLabel: "Name",
    emailLabel: "Email",
    submitLabel: "Subscribe",
    honeypotLabel: "Do not fill this field",
    newsletterPageTitle: "SPICe Lab science newsletter",
    newsletterPageLead:
      "Subscribe to the SPICe Lab science newsletter for clear briefings on water, mining, soils, and climate in Chile.",
    thanksTitle: "Thanks for subscribing",
    thanksLead: "Your email is registered for the SPICe Lab science newsletter.",
    backToBlog: "Back to the journal",
    waText: "Hello%20SPICe%20Lab%2C%20I%20would%20like%20to%20inquire%20about%20your%20geochemistry%20services.",
    waAria: "Contact us on WhatsApp",
    footerLegal: "South Pacific Isotope Centre SpA · Lanco, Los Ríos Region, Chile",
    rssTitle: "SPICe Lab — Science Journal",
    rssDesc: "Geochemistry, water, mining, and climate articles about Chile.",
  },
};

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeXml(value) {
  return escapeHtml(value).replace(/'/g, "&apos;");
}

function parseFrontmatter(raw) {
  if (!raw.startsWith("---\n")) {
    throw new Error("Markdown file is missing YAML frontmatter");
  }
  const end = raw.indexOf("\n---\n", 4);
  if (end === -1) throw new Error("Unclosed YAML frontmatter");
  const yaml = raw.slice(4, end);
  const body = raw.slice(end + 5);
  const data = {};
  for (const line of yaml.split("\n")) {
    const match = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!match) continue;
    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    data[match[1]] = value;
  }
  return { data, body };
}

function inlineMarkdown(text) {
  let html = escapeHtml(text);
  html = html.replace(
    /\[([^\]]+)\]\((https?:\/\/[^)]+|\/[^)]+)\)/g,
    '<a href="$2">$1</a>'
  );
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>");
  return html;
}

function isFaqHeading(text) {
  return /^(preguntas frecuentes|frequently asked questions)$/i.test(text.trim());
}

function isRefsHeading(text) {
  return /^(referencias|references)$/i.test(text.trim());
}

function renderMarkdown(body, langPack) {
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  const html = [];
  let i = 0;
  let inFaq = false;
  let inRefs = false;
  let skippedH1 = false;
  let skippedDirect = false;
  let directAnswer = "";

  const flushParagraph = (buf) => {
    const text = buf.join(" ").trim();
    if (!text) return;
    const directMatch = text.match(
      /^\*\*(Respuesta directa|Direct answer):\*\*\s*(.*)$/i
    );
    if (directMatch && !skippedDirect) {
      directAnswer = directMatch[2].trim();
      skippedDirect = true;
      return;
    }
    if (inFaq) {
      const q = text.match(/^\*\*(.+)\*\*$/);
      if (q) {
        html.push(`<div class="faq-item"><h3>${inlineMarkdown(q[1])}</h3>`);
        return;
      }
      html.push(`<p>${inlineMarkdown(text)}</p></div>`);
      return;
    }
    html.push(`<p>${inlineMarkdown(text)}</p>`);
  };

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2].trim();
      if (level === 1 && !skippedH1) {
        skippedH1 = true;
        i += 1;
        continue;
      }
      if (inFaq) {
        inFaq = false;
        html.push("</section>");
      }
      if (isFaqHeading(text)) {
        inFaq = true;
        html.push(`<section class="faq-section"><h2>${escapeHtml(langPack.faqHeading)}</h2>`);
        i += 1;
        continue;
      }
      if (isRefsHeading(text)) {
        inRefs = true;
        html.push(`<h2>${escapeHtml(langPack.refsHeading)}</h2>`);
        i += 1;
        continue;
      }
      html.push(`<h2>${inlineMarkdown(text)}</h2>`);
      i += 1;
      continue;
    }

    if (/^[-*]\s+/.test(line) || /^\d+\.\s+/.test(line)) {
      const ordered = /^\d+\.\s+/.test(line);
      const items = [];
      while (i < lines.length && (/^[-*]\s+/.test(lines[i]) || /^\d+\.\s+/.test(lines[i]))) {
        items.push(lines[i].replace(/^([-*]|\d+\.)\s+/, ""));
        i += 1;
      }
      const tag = ordered ? "ol" : "ul";
      html.push(
        `<${tag}>${items.map((item) => `<li>${inlineMarkdown(item)}</li>`).join("")}</${tag}>`
      );
      continue;
    }

    const buf = [line.trim()];
    i += 1;
    const faqQuestionOnly = inFaq && /^\*\*.+\*\*$/.test(buf[0]);
    if (!faqQuestionOnly) {
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,3})\s+/.test(lines[i]) &&
        !/^[-*]\s+/.test(lines[i]) &&
        !/^\d+\.\s+/.test(lines[i]) &&
        !(inFaq && /^\*\*.+\*\*$/.test(lines[i].trim()))
      ) {
        buf.push(lines[i].trim());
        i += 1;
      }
    }
    flushParagraph(buf);
  }

  if (inFaq) html.push("</section>");
  return { html: html.join("\n"), directAnswer, inRefs };
}

function gtmHead() {
  return `<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-PP99D648');</script>
<!-- End Google Tag Manager -->
<script async src="https://www.googletagmanager.com/gtag/js?id=AW-18018765001"></script>
<script>
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'AW-18018765001');
</script>`;
}

function toPath(url) {
  return String(url).replace(SITE, "") || "/";
}

function headerHtml(pack, { esUrl, enUrl, activeBlog }) {
  const esPath = toPath(esUrl);
  const enPath = toPath(enUrl);
  const langDesktop =
    pack.lang === "es"
      ? `ES | <a href="${enPath}">EN</a>`
      : `<a href="${esPath}">ES</a> | EN`;
  const navLinks = [
    ...pack.nav.map(
      ([href, label]) => `        <a href="${href}">${label}</a>`
    ),
    `        <div class="nav-dropdown">
          <a href="https://agro.spicelab.cl/" class="nav-dropdown-toggle nav-agro">${pack.agroLabel}</a>
          <div class="nav-dropdown-menu nav-dropdown-menu--agro">
${pack.agroItems.map(([href, label]) => `            <a href="${href}">${label}</a>`).join("\n")}
          </div>
        </div>`,
    ...pack.afterAgro.map(([href, label]) => {
      const active = activeBlog && href === pack.blog ? ' class="active"' : "";
      return `        <a href="${href}"${active}>${label}</a>`;
    }),
  ].join("\n");

  const mobile = [
    ...pack.nav.map(([href, label]) => `      <a href="${href}" class="menu-link">${label}</a>`),
    `      <a href="https://agro.spicelab.cl/" class="menu-link menu-agro">${pack.agroLabel}</a>`,
    ...pack.agroItems.map(
      ([href, label]) => `      <a href="${href}" class="menu-link menu-sublink">${label}</a>`
    ),
    ...pack.afterAgro.map(([href, label]) => {
      const active = activeBlog && href === pack.blog ? " active" : "";
      return `      <a href="${href}" class="menu-link${active}">${label}</a>`;
    }),
  ].join("\n");

  return `<header>
  <nav class="main-nav">
    <div class="nav-wrap">
      <div class="logo-wrap">
        <a class="logo-link" href="${pack.home}">
          <img src="/assets/images/isotipo-sin-fondo.png" width="28" height="28" alt="SPICe Lab">
        </a>
      </div>
      <div class="nav-links">
${navLinks}
      </div>
    </div>
    <span class="lang-switch-desktop">${langDesktop}</span>
    <div class="menu-button-wrap">
      <span class="lang-switch-mobile">${langDesktop}</span>
      <button id="mobile-menu-button" class="mobile-menu-button" aria-label="${pack.menuAria}">
        <svg class="menu-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path id="menu-icon" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
        </svg>
      </button>
    </div>
  </nav>
  <div id="mobile-menu" class="mobile-menu-container">
    <nav class="mobile-menu-nav">
${mobile}
    </nav>
  </div>
</header>`;
}

function footerHtml(pack) {
  return `<footer>
  <div class="footer-content">
    <p class="footer-name">SPICe Lab</p>
    <p class="footer-legal">&copy; <span id="footer-yr">2026</span> ${pack.footerLegal}</p>
    <div class="site-footer-links">
      <a href="${pack.blog}">${pack.navLabel}</a>
      <a href="${pack.newsletter}">Newsletter</a>
      <a href="${pack.servicesHref}">${pack.lang === "es" ? "Servicios" : "Services"}</a>
      <a href="${pack.contactHref}">${pack.lang === "es" ? "Contacto" : "Contact"}</a>
      <a href="${pack.feed}">RSS</a>
    </div>
  </div>
</footer>
<script>var fy=document.getElementById("footer-yr");if(fy)fy.textContent=new Date().getFullYear();</script>
<a href="https://wa.me/56971540665?text=${pack.waText}" class="whatsapp-float" target="_blank" rel="noopener noreferrer" aria-label="${pack.waAria}">
  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
  </svg>
  <span class="wa-label">WhatsApp</span>
</a>
<script src="/assets/js/main.js"></script>
<script src="/spice-widget.js" defer data-site="spicelab"></script>`;
}

function agroReadingHtml(lang, pageKey) {
  const page = AGRO_READING.pages[pageKey]?.[lang];
  if (!page) {
    throw new Error(`Missing agro reading copy for ${pageKey}/${lang}`);
  }
  const items = page.linkIds.map((id) => {
    const link = AGRO_READING.links[id];
    if (!link) throw new Error(`Unknown agro reading link id: ${id}`);
    return `        <a href="${escapeHtml(link.href)}" lang="es">${escapeHtml(link.label)}</a>`;
  });
  return `<section class="agro-reading">
        <h2>${escapeHtml(page.heading)}</h2>
        <p>${escapeHtml(page.intro)}</p>
        <div class="agro-reading-list">
${items.join("\n")}
        </div>
        <p class="agro-reading-all"><a href="${escapeHtml(AGRO_READING.indexUrl)}">${escapeHtml(page.allLabel)}</a></p>
      </section>`;
}

function newsletterForm(pack, { compact } = {}) {
  const idPrefix = compact ? "nl-compact" : "nl-page";
  return `<section class="newsletter-box" id="newsletter">
  <h2>${escapeHtml(pack.newsletterTitle)}</h2>
  <p>${escapeHtml(pack.newsletterLead)}</p>
  <form class="newsletter-form" name="${pack.formName}" method="POST" action="${pack.newsletterThanks}" data-netlify="true" netlify-honeypot="bot-field">
    <input type="hidden" name="form-name" value="${pack.formName}">
    <p class="hp-field">
      <label>${escapeHtml(pack.honeypotLabel)} <input name="bot-field" tabindex="-1" autocomplete="off"></label>
    </p>
    <div class="form-row">
      <div>
        <label for="${idPrefix}-name">${escapeHtml(pack.nameLabel)}</label>
        <input id="${idPrefix}-name" type="text" name="name" autocomplete="name">
      </div>
      <div>
        <label for="${idPrefix}-email">${escapeHtml(pack.emailLabel)}</label>
        <input id="${idPrefix}-email" type="email" name="email" autocomplete="email" required>
      </div>
    </div>
    <input type="hidden" name="language" value="${pack.lang}">
    <button class="button button-primary" type="submit">${escapeHtml(pack.submitLabel)}</button>
  </form>
</section>`;
}

function pageShell({ pack, title, description, canonical, esUrl, enUrl, extraHead, body, activeBlog }) {
  const ogImage = `${SITE}/assets/images/horizontal-positivo.png`;
  return `<!DOCTYPE html>
<html lang="${pack.htmlLang}">
<head>
${gtmHead()}
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<meta name="author" content="Dr. Marcos Salas-Saavedra, SPICe Lab">
<meta name="robots" content="index, follow">
<link rel="canonical" href="${canonical}" />
<link rel="alternate" hreflang="es-CL" href="${esUrl}" />
<link rel="alternate" hreflang="es" href="${esUrl}" />
<link rel="alternate" hreflang="en" href="${enUrl}" />
<link rel="alternate" hreflang="x-default" href="${esUrl}" />
<link rel="alternate" type="application/rss+xml" title="${escapeHtml(pack.rssTitle)}" href="${SITE}${pack.feed}" />
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:type" content="${extraHead?.ogType || "website"}">
<meta property="og:image" content="${ogImage}" />
<meta property="og:url" content="${canonical}" />
<meta property="og:site_name" content="SPICe Lab" />
<meta property="og:locale" content="${pack.locale}" />
<meta property="og:locale:alternate" content="${pack.localeAlt}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${escapeHtml(title)}" />
<meta name="twitter:description" content="${escapeHtml(description)}" />
<meta name="twitter:image" content="${ogImage}" />
<link rel="icon" href="/assets/images/isotipo-sin-fondo.png" type="image/png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="/assets/css/index.css" />
<link rel="stylesheet" href="/assets/css/pages/blog.css" />
${extraHead?.jsonLd || ""}
</head>
<body>
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-PP99D648" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
${headerHtml(pack, { esUrl, enUrl, activeBlog })}
${body}
${footerHtml(pack)}
</body>
</html>
`;
}

function writeFile(rel, contents) {
  const full = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, contents);
}

function loadArticles(manifest) {
  return manifest.articles.map((article) => {
    const loaded = { id: article.id, publish_date: article.publish_date, author: article.author };
    for (const lang of ["es", "en"]) {
      const meta = article[lang];
      const raw = fs.readFileSync(path.join(ROOT, "content/blog", meta.file), "utf8");
      const parsed = parseFrontmatter(raw);
      if (parsed.data.slug !== meta.slug) {
        throw new Error(`Slug mismatch for ${meta.file}: ${parsed.data.slug} vs ${meta.slug}`);
      }
      loaded[lang] = { ...meta, frontmatter: parsed.data, body: parsed.body };
    }
    return loaded;
  });
}

function articlePath(lang, slug) {
  return lang === "es" ? `/bitacora/${slug}/` : `/en/journal/${slug}/`;
}

function buildArticlePage(article, lang, articles) {
  const pack = I18N[lang];
  const meta = article[lang];
  const other = article[lang === "es" ? "en" : "es"];
  const rendered = renderMarkdown(meta.body, pack);
  if (!rendered.directAnswer) {
    throw new Error(`Missing direct answer in ${meta.file}`);
  }

  const relatedIds = RELATED[article.id] || [];
  const related = relatedIds
    .map((id) => articles.find((item) => item.id === id))
    .filter(Boolean)
    .map((item) => item[lang]);

  const esUrl = `${SITE}${articlePath("es", article.es.slug)}`;
  const enUrl = `${SITE}${articlePath("en", article.en.slug)}`;
  const canonical = lang === "es" ? esUrl : enUrl;

  const articleLd = {
    ...meta.json_ld.article,
    mainEntityOfPage: canonical,
    url: canonical,
    image: `${SITE}/assets/images/horizontal-positivo.png`,
    publisher: {
      "@type": "Organization",
      name: "SPICe Lab",
      url: `${SITE}/`,
      logo: {
        "@type": "ImageObject",
        url: `${SITE}/assets/images/horizontal-positivo.png`,
      },
    },
  };
  const faqLd = meta.json_ld.faq_page;
  const jsonLd = `<script type="application/ld+json">${JSON.stringify(articleLd)}</script>
<script type="application/ld+json">${JSON.stringify(faqLd)}</script>`;

  const relatedHtml = related
    .map(
      (item) =>
        `<a href="${articlePath(lang, item.slug)}">${escapeHtml(item.title)}</a>`
    )
    .join("\n");

  const body = `<main class="blog-page">
  <nav class="breadcrumbs" aria-label="${pack.lang === "es" ? "Migas de pan" : "Breadcrumb"}">
    <a href="${pack.home}">${pack.lang === "es" ? "Inicio" : "Home"}</a>
    <span aria-hidden="true">/</span>
    <a href="${pack.blog}">${escapeHtml(pack.navLabel)}</a>
    <span aria-hidden="true">/</span>
    <span>${escapeHtml(meta.title)}</span>
  </nav>
  <section class="blog-hero">
    <div class="blog-hero-inner">
      <span class="blog-kicker">${escapeHtml(meta.category)}</span>
      <h1>${escapeHtml(meta.title)}</h1>
      <div class="blog-meta">
        <span>${escapeHtml(article.author.name)}</span>
        <time datetime="${article.publish_date}">${article.publish_date}</time>
        <a href="${lang === "es" ? articlePath("en", other.slug) : articlePath("es", other.slug)}">${pack.langSwitchOther}</a>
      </div>
    </div>
  </section>
  <article class="blog-article">
    <div class="blog-article-inner">
      <aside class="direct-answer">
        <span class="direct-answer-label">${escapeHtml(pack.directLabel)}</span>
        <p>${inlineMarkdown(rendered.directAnswer)}</p>
      </aside>
      <div class="article-body">
${rendered.html}
      </div>
      <div class="article-cta">
        <p>${escapeHtml(pack.ctaText)}</p>
        <div class="article-cta-links">
          <a class="button button-primary" href="${pack.servicesHref}">${escapeHtml(pack.servicesLabel)}</a>
          <a class="button button-secondary" href="${pack.contactHref}">${escapeHtml(pack.contactLabel)}</a>
        </div>
      </div>
      <section class="related-section">
        <h2>${escapeHtml(pack.relatedHeading)}</h2>
        <div class="related-list">
${relatedHtml}
        </div>
      </section>
      ${agroReadingHtml(lang, article.id)}
      ${newsletterForm(pack, { compact: true })}
    </div>
  </article>
</main>`;

  const html = pageShell({
    pack,
    title: `${meta.title} | SPICe Lab`,
    description: meta.meta_description,
    canonical,
    esUrl,
    enUrl,
    extraHead: { ogType: "article", jsonLd },
    body,
    activeBlog: true,
  });

  const outDir = lang === "es" ? `bitacora/${meta.slug}` : `en/journal/${meta.slug}`;
  writeFile(`${outDir}/index.html`, html);
}

function buildIndex(lang, articles) {
  const pack = I18N[lang];
  const esUrl = `${SITE}/bitacora/`;
  const enUrl = `${SITE}/en/journal/`;
  const canonical = lang === "es" ? esUrl : enUrl;
  const cards = articles
    .map((article) => {
      const meta = article[lang];
      return `<a class="blog-card" href="${articlePath(lang, meta.slug)}">
        <span class="blog-card-cat">${escapeHtml(meta.category)}</span>
        <h2>${escapeHtml(meta.title)}</h2>
        <p>${escapeHtml(meta.meta_description)}</p>
        <span class="blog-card-more">${escapeHtml(pack.readMore)}</span>
      </a>`;
    })
    .join("\n");

  const jsonLd = `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Blog",
    name: pack.blogTitle,
    url: canonical,
    inLanguage: pack.htmlLang,
    publisher: { "@type": "Organization", name: "SPICe Lab", url: `${SITE}/` },
  })}</script>`;

  const body = `<main class="blog-page">
  <nav class="breadcrumbs" aria-label="${pack.lang === "es" ? "Migas de pan" : "Breadcrumb"}">
    <a href="${pack.home}">${pack.lang === "es" ? "Inicio" : "Home"}</a>
    <span aria-hidden="true">/</span>
    <span>${escapeHtml(pack.navLabel)}</span>
  </nav>
  <section class="blog-hero">
    <div class="blog-hero-inner">
      <span class="blog-kicker">SPICe Lab</span>
      <h1>${escapeHtml(pack.blogTitle)}</h1>
      <p class="blog-hero-lead">${escapeHtml(pack.blogLead)}</p>
    </div>
  </section>
  <section class="blog-index">
    <div class="blog-index-inner">
      <div class="blog-card-grid">
${cards}
      </div>
      ${agroReadingHtml(lang, "index")}
      ${newsletterForm(pack)}
    </div>
  </section>
</main>`;

  const html = pageShell({
    pack,
    title: pack.pageTitle,
    description: pack.blogLead,
    canonical,
    esUrl,
    enUrl,
    extraHead: { jsonLd },
    body,
    activeBlog: true,
  });
  writeFile(lang === "es" ? "bitacora/index.html" : "en/journal/index.html", html);
}

function buildNewsletterPages(lang) {
  const pack = I18N[lang];
  const esUrl = `${SITE}/newsletter/`;
  const enUrl = `${SITE}/en/newsletter/`;
  const canonical = lang === "es" ? esUrl : enUrl;
  const body = `<main class="blog-page">
  <section class="blog-hero">
    <div class="blog-hero-inner">
      <span class="blog-kicker">SPICe Lab</span>
      <h1>${escapeHtml(pack.newsletterPageTitle)}</h1>
      <p class="blog-hero-lead">${escapeHtml(pack.newsletterPageLead)}</p>
    </div>
  </section>
  <section class="newsletter-page">
    <div class="newsletter-inner">
      ${newsletterForm(pack)}
      <p class="newsletter-note"><a href="${pack.blog}">${escapeHtml(pack.backToBlog)}</a></p>
    </div>
  </section>
</main>`;
  writeFile(
    lang === "es" ? "newsletter/index.html" : "en/newsletter/index.html",
    pageShell({
      pack,
      title: `${pack.newsletterPageTitle} | SPICe Lab`,
      description: pack.newsletterPageLead,
      canonical,
      esUrl,
      enUrl,
      body,
      activeBlog: false,
    })
  );

  const thanksCanonical = `${SITE}${pack.newsletterThanks}`;
  const thanksBody = `<main class="thanks-page">
    <h1>${escapeHtml(pack.thanksTitle)}</h1>
    <p>${escapeHtml(pack.thanksLead)}</p>
    <p><a class="button button-primary" href="${pack.blog}">${escapeHtml(pack.backToBlog)}</a></p>
  </main>`;
  const thanksHtml = pageShell({
    pack,
    title: `${pack.thanksTitle} | SPICe Lab`,
    description: pack.thanksLead,
    canonical: thanksCanonical,
    esUrl: `${SITE}/newsletter/gracias/`,
    enUrl: `${SITE}/en/newsletter/thanks/`,
    body: thanksBody,
    activeBlog: false,
  }).replace('content="index, follow"', 'content="noindex, nofollow"');
  writeFile(
    lang === "es" ? "newsletter/gracias/index.html" : "en/newsletter/thanks/index.html",
    thanksHtml
  );
}

function rfc822(dateStr) {
  return new Date(`${dateStr}T12:00:00Z`).toUTCString();
}

function buildRss(lang, articles) {
  const pack = I18N[lang];
  const items = articles
    .map((article) => {
      const meta = article[lang];
      const url = `${SITE}${articlePath(lang, meta.slug)}`;
      return `    <item>
      <title>${escapeXml(meta.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <pubDate>${rfc822(article.publish_date)}</pubDate>
      <description>${escapeXml(meta.meta_description)}</description>
    </item>`;
    })
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(pack.rssTitle)}</title>
    <link>${SITE}${pack.blog}</link>
    <description>${escapeXml(pack.rssDesc)}</description>
    <language>${pack.lang === "es" ? "es-cl" : "en"}</language>
${items}
  </channel>
</rss>
`;
  writeFile(lang === "es" ? "bitacora/feed.xml" : "en/journal/feed.xml", xml);
}

function sitemapUrl(loc, lastmod, alternates) {
  const alt = alternates
    ? `
    <xhtml:link rel="alternate" hreflang="es-CL" href="${alternates.es}"/>
    <xhtml:link rel="alternate" hreflang="es" href="${alternates.es}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${alternates.en}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${alternates.es}"/>`
    : "";
  return `  <url>
    <loc>${loc}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""}${alt}
  </url>`;
}

function buildSitemap(articles) {
  const staticPairs = [
    ["https://spicelab.cl/", "https://spicelab.cl/en/"],
    ["https://spicelab.cl/acerca-de/", "https://spicelab.cl/en/about/"],
    ["https://spicelab.cl/equipo/", "https://spicelab.cl/en/team/"],
    ["https://spicelab.cl/servicios/", "https://spicelab.cl/en/services/"],
    ["https://spicelab.cl/proyectos/", "https://spicelab.cl/en/projects/"],
    ["https://spicelab.cl/muestras/", "https://spicelab.cl/en/samples/"],
    ["https://spicelab.cl/contacto/", "https://spicelab.cl/en/contact/"],
    ["https://spicelab.cl/bitacora/", "https://spicelab.cl/en/journal/"],
    ["https://spicelab.cl/newsletter/", "https://spicelab.cl/en/newsletter/"],
  ];
  const urls = [];
  for (const [es, en] of staticPairs) {
    urls.push(sitemapUrl(es, "2026-12-27", { es, en }));
    urls.push(sitemapUrl(en, "2026-12-27", { es, en }));
  }
  urls.push(sitemapUrl("https://spicelab.cl/en/profitable-garden-35/", "2026-12-27"));
  for (const article of articles) {
    const es = article.es.url;
    const en = article.en.url;
    urls.push(sitemapUrl(es, article.publish_date, { es, en }));
    urls.push(sitemapUrl(en, article.publish_date, { es, en }));
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;
  writeFile("sitemap.xml", xml);
}

function main() {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
  const articles = loadArticles(manifest);
  if (articles.length !== 7) {
    throw new Error(`Expected 7 articles, found ${articles.length}`);
  }
  for (const lang of ["es", "en"]) {
    buildIndex(lang, articles);
    buildNewsletterPages(lang);
    buildRss(lang, articles);
    for (const article of articles) buildArticlePage(article, lang, articles);
  }
  buildSitemap(articles);
  for (const stale of ["blog", "en/blog"]) {
    fs.rmSync(path.join(ROOT, stale), { recursive: true, force: true });
  }
  console.log("Built bilingual Bitácora/Journal pages, RSS feeds, newsletter pages, and sitemap.xml");
}

main();
