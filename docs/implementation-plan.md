# Airmark implementation plan

Start with one private owner, verified TLS, one database and a bounded cron command. The locked development stack needs PHP 8.4.1 or newer. Verify both CLI and web PHP, database, resource limits, mail ports, cron interval and acceptable use in Hostinger before activating live delivery.

1. Protect access. Add account credentials, outbox, draft editing, time conversion, locks, attempt history, throttling and health.
2. Add local mailbox browsing, supported sync, imports, suppression and personalized batches.
3. Add calendar, recurring exceptions, tasks and reminders.
4. Add opt-in contextual assistance with server-side cost controls.
5. Add versioned workflows, validation, persisted execution and approval.
6. Add scoped agents and integration controls. Verify failures, performance and deployment separately.

See verification.md for the actual status of each stage.
