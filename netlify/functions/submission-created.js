/**
 * Netlify Forms event: submission-created
 * Syncs science-newsletter signups to Brevo list 7.
 * Contact forms (contacto, contact) are ignored.
 *
 * Env: BREVO_API_KEY (Netlify Functions scope). Never commit the key.
 */
"use strict";

const NEWSLETTER_FORMS = new Set(["newsletter-ciencia", "science-newsletter"]);
const BREVO_LIST_ID = 7;
const BREVO_CONTACTS_URL = "https://api.brevo.com/v3/contacts";

function jsonResponse(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

function readApiKey() {
  if (typeof Netlify !== "undefined" && Netlify.env && typeof Netlify.env.get === "function") {
    const fromNetlify = Netlify.env.get("BREVO_API_KEY");
    if (fromNetlify) return fromNetlify;
  }
  return process.env.BREVO_API_KEY || "";
}

function parsePayload(event) {
  if (!event) return {};
  if (event.payload) return event.payload;
  if (typeof event.body === "string" && event.body) {
    try {
      const parsed = JSON.parse(event.body);
      return parsed.payload || parsed;
    } catch {
      return {};
    }
  }
  if (event.body && typeof event.body === "object") {
    return event.body.payload || event.body;
  }
  return {};
}

function extractEmail(data) {
  if (!data || typeof data !== "object") return "";
  const raw = data.email || data.correo || data.EMAIL || "";
  return String(raw).trim().toLowerCase();
}

async function syncContactToBrevo({ email, name, language, apiKey, fetchImpl }) {
  const fetchFn = fetchImpl || globalThis.fetch;
  const attributes = {};
  if (name) {
    attributes.FIRSTNAME = name;
    attributes.NOMBRE = name;
  }
  if (language) attributes.LANGUAGE = language;

  const response = await fetchFn(BREVO_CONTACTS_URL, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      email,
      updateEnabled: true,
      listIds: [BREVO_LIST_ID],
      attributes,
    }),
  });

  const text = await response.text();
  return { ok: response.ok, status: response.status, body: text };
}

async function handleSubmission(event, options = {}) {
  const payload = parsePayload(event);
  const formName = payload.form_name || payload.formName || "";
  const data = payload.data || {};

  if (!NEWSLETTER_FORMS.has(formName)) {
    console.log(
      `[submission-created] Ignoring form "${formName || "(unknown)"}"; science newsletter forms only.`
    );
    return jsonResponse(200, { ok: true, ignored: true, form: formName || null });
  }

  const email = extractEmail(data);
  if (!email || !email.includes("@")) {
    console.error("[submission-created] Newsletter submission missing a valid email.");
    return jsonResponse(400, { ok: false, error: "missing_email" });
  }

  const apiKey = options.apiKey !== undefined ? options.apiKey : readApiKey();
  if (!apiKey) {
    console.error(
      "[submission-created] BREVO_API_KEY is not set. Newsletter signup was stored in Netlify Forms, but the contact was not synced to Brevo list 7 (Newsletter SPICe Lab (Ciencia)). Set BREVO_API_KEY in Netlify env vars for spicelabchile."
    );
    return jsonResponse(200, { ok: true, synced: false, reason: "missing_api_key" });
  }

  try {
    const result = await syncContactToBrevo({
      email,
      name: String(data.name || data.nombre || "").trim(),
      language: String(data.language || data.lang || "").trim(),
      apiKey,
      fetchImpl: options.fetchImpl,
    });

    if (!result.ok) {
      console.error(
        `[submission-created] Brevo sync failed (${result.status}): ${result.body}`
      );
      return jsonResponse(502, { ok: false, error: "brevo_sync_failed", status: result.status });
    }

    console.log(
      `[submission-created] Synced ${email} to Brevo list ${BREVO_LIST_ID} from form ${formName}.`
    );
    return jsonResponse(200, { ok: true, synced: true, listId: BREVO_LIST_ID });
  } catch (error) {
    console.error("[submission-created] Brevo request error:", error && error.message);
    return jsonResponse(502, { ok: false, error: "brevo_request_error" });
  }
}

exports.handler = async (event) => handleSubmission(event);
exports.handleSubmission = handleSubmission;
exports.NEWSLETTER_FORMS = NEWSLETTER_FORMS;
exports.BREVO_LIST_ID = BREVO_LIST_ID;
exports.syncContactToBrevo = syncContactToBrevo;
