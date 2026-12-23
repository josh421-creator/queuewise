import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const env = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  SUPABASE_URL: z.string().url(),
  SUPABASE_ANON_KEY: z.string().min(1),
  QUEUEWISE_ORG_ID: z.string().uuid(),
}).parse(process.env);

const entryInput = z.object({
  serviceId: z.string().uuid(),
  ticketCode: z.string().trim().min(2).max(32).regex(/^[A-Z0-9-]+$/),
});
const headers = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };

function reply(res: import("node:http").ServerResponse, status: number, body: unknown) {
  res.writeHead(status, headers);
  res.end(JSON.stringify(body));
}

const server = (await import("node:http")).createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/health") return reply(res, 200, { ok: true });
  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("allow", "GET, POST");
    return reply(res, 405, { error: "method_not_allowed" });
  }

  // Forward the caller's Supabase JWT so Postgres RLS remains the authorization boundary.
  const token = req.headers.authorization;
  if (!token?.startsWith("Bearer ")) return reply(res, 401, { error: "bearer_token_required" });
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: token } },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  if (req.method === "GET" && req.url === "/api/queue") {
    const { data, error } = await supabase.from("queue_entries")
      .select("id, service_id, ticket_code, status, created_at")
      .eq("org_id", env.QUEUEWISE_ORG_ID).eq("status", "waiting")
      .order("created_at", { ascending: true }).limit(100);
    if (error) return reply(res, 403, { error: "queue_read_failed" });
    return reply(res, 200, { entries: data });
  }

  if (req.method === "POST" && req.url === "/api/queue") {
    let raw = "";
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 16_384) return reply(res, 413, { error: "request_too_large" });
    }
    let body: unknown;
    try { body = JSON.parse(raw); } catch { return reply(res, 400, { error: "invalid_json" }); }
    const parsed = entryInput.safeParse(body);
    if (!parsed.success) return reply(res, 400, { error: "invalid_queue_entry" });

    const { data, error } = await supabase.from("queue_entries").insert({
      org_id: env.QUEUEWISE_ORG_ID,
      service_id: parsed.data.serviceId,
      ticket_code: parsed.data.ticketCode,
    }).select("id, service_id, ticket_code, status, created_at").single();
    if (error || !data) return reply(res, 403, { error: "queue_write_failed" });
    return reply(res, 201, { entry: data });
  }

  return reply(res, 404, { error: "not_found" });
});

server.listen(env.PORT, "127.0.0.1", () => {
  console.log(`QueueWise listening on 127.0.0.1:${env.PORT}`);
});
