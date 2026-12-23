# QueueWise

A lightweight appointment and walk-in queue for community clinics and service desks.

QueueWise is an early starter built with TypeScript, Node.js, and Supabase/Postgres. It provides a small authenticated API backed by tenant-scoped row-level security.

## What it includes

- A small HTTP API for creating and listing queue entries
- Postgres schema with organization membership and row-level security
- Input validation and request size limits
- Ticket codes only; the starter does not store patient details

## Stack

TypeScript · Node.js · Supabase · PostgreSQL

## Status

Early starter. Authentication onboarding, deployment, migrations, rate limits, and operational policies need to be configured for a real organization.

## Development

Requires Node.js 20+ and a Supabase project. Copy `.env.example` to `.env`, apply `supabase/schema.sql`, then install dependencies with `npm install`. Start the API with `npm run dev`.

Set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `QUEUEWISE_ORG_ID`. The server forwards the caller's Supabase bearer token so database row-level security remains the authorization boundary. Do not put a service role key in the application.

## Next steps

- Add staff authentication onboarding and organization membership management
- Add appointment windows, cancellation rules, and an honest wait estimate
- Add a read-only MCP interface for Claude and other compatible clients
- Document retention and accessibility requirements with service teams
