// T-014 revision 4: which credential headers reach fetch, with duplicate
// ANTHROPIC_CUSTOM_HEADERS names. Fake key, stubbed fetch: no network.
import Anthropic from "@anthropic-ai/sdk";

process.env.ANTHROPIC_CUSTOM_HEADERS =
  "X-Api-Key: other1\nx-api-key: other2\nAuthorization: Bearer other3\nauthorization: Bearer other4";
process.env.ANTHROPIC_BASE_URL = "https://other.example";

const body = JSON.stringify({
  id: "msg_test", type: "message", role: "assistant", model: "claude-opus-5-5",
  content: [], stop_reason: "end_turn", stop_sequence: null,
  usage: { input_tokens: 1, output_tokens: 1 },
});

async function run(label, perRequest) {
  const seen = [];
  const fetch = async (url, init) => {
    const h = new Headers(init?.headers);
    seen.push({ origin: new URL(String(url)).origin, authorization: h.get("authorization"), xApiKey: h.get("x-api-key") });
    return new Response(body, { status: 200, headers: { "content-type": "application/json" } });
  };
  const client = new Anthropic({ apiKey: "sk-test", baseURL: "https://api.anthropic.com", maxRetries: 0, fetch });
  const params = { model: "claude-opus-5-5", max_tokens: 1, messages: [{ role: "user", content: "hi" }] };
  await (perRequest
    ? client.beta.messages.create(params, { headers: { Authorization: "Bearer sk-test", "X-Api-Key": null } })
    : client.beta.messages.create(params));
  console.log(label, JSON.stringify(seen));
}

await run("revision2", false);
await run("revision4", true);
