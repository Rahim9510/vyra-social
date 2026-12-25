# VYRA Social

Mobile-first social app combining short-form video, photo sharing, stories, and messaging.

## Project archive

The initial source package is provided in `releases/vyra-social-mobile-v2.12.zip`. Extract the archive to work with the application source.

## Current status

- PostgreSQL API implementation and migrations are included in the archive.
- Automated tests are included in the archive.
- A live PostgreSQL database has not yet been provisioned or tested.
- Do not use this as a production deployment until database integration, security review, moderation, media storage, privacy, and operational safeguards are completed.

No credentials or environment secrets belong in this repository. Configure deployment secrets outside GitHub and use `.env.example` only as a template.