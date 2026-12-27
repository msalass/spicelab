"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const {
  handleSubmission,
  BREVO_LIST_ID,
} = require("../netlify/functions/submission-created.js");

function eventFor(formName, data) {
  return {
    body: JSON.stringify({
      payload: {
        form_name: formName,
        data,
      },
    }),
  };
}

describe("submission-created science newsletter sync", () => {
  it("ignores contact forms", async () => {
    const result = await handleSubmission(eventFor("contacto", { correo: "a@b.cl" }), {
      apiKey: "test-key",
      fetchImpl: async () => {
        throw new Error("Brevo should not be called for contact forms");
      },
    });
    assert.equal(result.statusCode, 200);
    const body = JSON.parse(result.body);
    assert.equal(body.ignored, true);
  });

  it("handles a missing BREVO_API_KEY without calling Brevo", async () => {
    const result = await handleSubmission(
      eventFor("newsletter-ciencia", { email: "lector@example.com", name: "Ana" }),
      { apiKey: "" }
    );
    assert.equal(result.statusCode, 200);
    const body = JSON.parse(result.body);
    assert.equal(body.synced, false);
    assert.equal(body.reason, "missing_api_key");
  });

  it("posts newsletter signups to Brevo list 7 with updateEnabled", async () => {
    const calls = [];
    const result = await handleSubmission(
      eventFor("science-newsletter", {
        email: "Reader@Example.com",
        name: "Camila",
        language: "en",
      }),
      {
        apiKey: "test-key",
        fetchImpl: async (url, options) => {
          calls.push({ url, options });
          return {
            ok: true,
            status: 201,
            text: async () => "",
          };
        },
      }
    );

    assert.equal(result.statusCode, 200);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, "https://api.brevo.com/v3/contacts");
    assert.equal(calls[0].options.headers["api-key"], "test-key");
    const payload = JSON.parse(calls[0].options.body);
    assert.equal(payload.email, "reader@example.com");
    assert.equal(payload.updateEnabled, true);
    assert.deepEqual(payload.listIds, [BREVO_LIST_ID]);
    assert.equal(payload.attributes.FIRSTNAME, "Camila");
    assert.equal(payload.attributes.LANGUAGE, "en");
  });
});
