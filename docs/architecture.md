# Architecture

One Laravel application serves authenticated Inertia pages. The dashboard loads one module at a time. Vite splits the calendar, agents, workflow editor, campaigns and assistant into separate chunks. Public registration is disabled. Fortify provides login throttling, MFA and passkey routes. Each mailbox belongs to its user. SMTP uses the selected mailbox address for login, From and Reply-To. The transport is restricted to configured server names. Incoming mail is reduced to text, never injected into HTML. Outgoing HTML is generated from escaped text. Attachments use random private paths and authenticated downloads.

## Dispatch

```mermaid
sequenceDiagram
    participant UI as Composer
    participant DB as Database
    participant C as Cron
    participant S as SMTP
    UI->>DB: Save token, revision, UTC time and zone
    C->>DB: Lock due rows and enqueue IDs with revisions
    C->>DB: Claim after quota and suppression checks
    alt Simulation
        C->>DB: Record simulated MIME build
    else Live and verified
        C->>S: Submit with stable Message-ID
        S-->>C: Acceptance, refusal or no definitive response
        C->>DB: Persist attempt and outcome
    end
```

The browser cannot dispatch directly. A transactional compare on status and revision makes stale jobs harmless. A shared database row serializes quota reservations. The cache lock and database queue must point to shared storage. A claim is final for editing. A worker lost before claiming can be requeued after five minutes. A lost processing claim becomes uncertain. Positive acceptance means submitted only. Unknown outcomes require provider reconciliation. Explicit transient refusal or failure to connect backs off two then ten minutes, up to three automatic attempts. Manual retry is limited to failed items. Messages over WORKSPACE_LATE_MINUTES late, 30 by default, require review. A local time with zero or multiple UTC equivalents is rejected. Web, PHP CLI and DB clocks must agree.

## Storage map

| Area       | Tables and ownership                                                                                                                                           |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identity   | users, sessions, passkeys, mail_accounts with encrypted password                                                                                               |
| Mail       | messages by mailbox, validity and UID. outbox_messages holds drafts and sends with recipient JSON and private file references                                  |
| Campaigns  | campaigns with user and fingerprint uniqueness. Each recipient is a separate outbox row. suppressions are scoped to the user                                   |
| Operations | jobs, cache_locks, scheduler_health and send_attempts indexed by account or provider and time                                                                  |
| Calendar   | planner_items stores tasks and events, timezone, recurrence exceptions and optional source message                                                             |
| Assistance | ai_providers contains an encrypted key. usage_records holds token counts and estimated microdollars. agents and agent_runs scope single actions to one mailbox |
| Automation | workflows points to immutable workflow_versions. workflow_runs and approval_requests retain progress, deduplication tokens and payload digests                 |

The migrations are the authoritative schema. No external public API is exposed. Same-origin routes require authenticated sessions, CSRF and verified users.

## Boundaries

IMAP uses a short TLS session and read-only EXAMINE with BODY.PEEK. The first sync takes the latest ten UIDs. Later passes request higher UIDs and advance after each insert. Changing UIDVALIDITY hides the old epoch. Older mail is retained locally. Header parsing, date handling and MIME support are deliberately limited. Searches use SQL LIKE on metadata and locally fetched text. No vector search.

The assistant uses the [Responses API](https://developers.openai.com/api/docs/guides/structured-outputs?api-mode=responses) with a fixed destination, structured output, no tools or redirects, store disabled, 6 KB of source and up to 800 output tokens. Each call reserves 25,000 microdollars before HTTP. Failed requests keep the reservation. Standard estimates use the published [mini](https://developers.openai.com/api/docs/models/gpt-5.4-mini) and [nano](https://developers.openai.com/api/docs/models/gpt-5.4-nano) rates and may differ from billing. Review pricing before use. Agent results are private database content until cleared. The assistant cannot send, approve or invoke arbitrary tools.

Manual linear flows allow up to 16 nodes. One transaction locks the run, performs one local action and advances its cursor. Duplicate triggers reuse a token. A pending approval locks the version and graph digest for one day. An approved task is due one day after processing. Dry runs skip effects. No automatic triggers or external writes exist. If sustained load demands it, first measure queue latency, database load and sync cost. A dedicated worker, Redis and indexed semantic retrieval can be evaluated separately later.
