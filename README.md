# VYRA Social

VYRA is a mobile-first social app concept combining photo sharing, short-form video, stories and direct messaging.

## Source status

The current application source is being added to this repository in stages. The VYRA 2.12 ZIP is also available in the ChatGPT conversation as a backup. This repository should not be treated as production-ready.

## Current engineering status

- Core configuration, PostgreSQL connection settings, migration SQL and database utility scripts are committed.
- The mobile UI and API entrypoint files are still being added.
- The local automated test suite previously reported 30 passing tests and 0 failures, using an injected/simulated database.
- No live PostgreSQL instance has been provisioned or verified.
- No production deployment is approved.

## Before production

Complete real PostgreSQL provisioning and migration testing, mobile UI-to-API end-to-end testing with separate accounts, security review, media/object storage, moderation and abuse reporting, privacy/terms, backups, monitoring and operational safeguards.

## Secrets

Never commit credentials, API keys, database URLs, private keys or real user data. Configure deployment secrets outside GitHub. Use `.env.example` only as a placeholder template.
