# VYRA Social

VYRA is a mobile-first social app concept combining photo sharing, short-form video, stories and direct messaging.

## Source status

The current application source is packaged separately as **VYRA 2.12** in the ChatGPT conversation. The ZIP is not yet committed to this GitHub repository. Do not assume that this repository contains the runnable application source until the source files have been added.

## Current engineering status

- PostgreSQL-backed API entry point and database migrations are present in the VYRA 2.12 source package.
- Authentication, sessions, posts, follows and direct-message routes have automated route tests.
- The latest local test run reported 30 passing tests and 0 failures.
- These tests use an injected/simulated database. No live PostgreSQL instance has been provisioned or verified.
- No production deployment is approved.

## Before production

Complete real PostgreSQL provisioning and migration testing, mobile UI-to-API end-to-end testing with separate accounts, security review, media/object storage, moderation and abuse reporting, privacy/terms, backups, monitoring and operational safeguards.

## Secrets

Never commit credentials, API keys, database URLs, private keys or real user data. Configure deployment secrets outside GitHub. Use `.env.example` only as a placeholder template.
