# VYRA Social

VYRA is a mobile-first social app concept combining photo sharing, short-form video, stories and direct messaging.

## Mobile preview

The root `index.html` is an interactive, mobile-first UI preview. It supports navigation, sample stories, a demo feed, likes, creating local demo posts, a discover screen, a sample inbox and a profile screen. Preview data is stored only in the current browser on the current device. It is not a shared social network and does not connect to the API or PostgreSQL.

The preview can be deployed with GitHub Pages using `.github/workflows/pages.yml`. In GitHub, open **Settings → Pages** and choose **GitHub Actions** as the build and deployment source if your repository plan supports Pages for a private repository. Then run the workflow from **Actions → Deploy VYRA mobile preview → Run workflow** or push a change to `main`. Once deployment succeeds, GitHub will show the live Pages URL in the workflow deployment.

## Backend and full application source

The VYRA 2.12 source package is available separately in the ChatGPT conversation. The root preview is intentionally a small static demo and is not the complete backend-connected app. PostgreSQL API integration, media storage, account email flows, production security and end-to-end testing against a live database are still incomplete.

## Tests and deployment safety

The previously verified local automated suite reported 30 passing tests and 0 failures using injected/simulated database dependencies. No live PostgreSQL instance has been provisioned or verified. No production deployment is approved.

## Secrets

Never commit credentials, API keys, database URLs, private keys or real user data. Configure deployment secrets outside GitHub. `.env.example` contains placeholders only.
