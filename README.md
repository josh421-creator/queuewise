# QueueWise

A lightweight appointment and walk-in queue for community clinics and service desks.

QueueWise is an early starter built with TypeScript, Node.js, and Supabase/Postgres. It focuses on clear queue state, privacy-conscious defaults, and an optional Model Context Protocol (MCP) read-only interface for Claude and other compatible clients.

## What it includes

- A small HTTP API for creating and listing queue entries
- Postgres schema with tenant-scoped row-level security
- Wait time estimates based on service rate, with no claim of guaranteed timing
- Read-only MCP tools for queue status and public wait estimates

## Stack

TypeScript · Node.js · Supabase · PostgreSQL · MCP

## Status

Early starter. Authentication, deployment, migrations, and operational policies need to be configured for a real organization. No patient details should be stored here.

## Development

Requires Node.js 20+ and a Supabase project. Copy `.env.example` to `.env`, apply `supabase/schema.sql`, then install dependencies with `npm install`. Start the API with `npm run dev`.

Set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `QUEUEWISE_ORG_ID`. The server uses the public anon key and relies on database policies; do not put a service role key in the application.

## Next steps

- Add staff authentication and organization membership
- Add appointment windows and cancellation rules
- Add rate limits, audit events, and deployment guidance
- Decide retention and accessibility requirements with the service team
