# OwnGoal Studio Website

The source for [owngoal.dev](https://owngoal.dev/).

## Development

```sh
pnpm install
pnpm dev
```

## Production

```sh
pnpm build
pnpm run deploy
```

Cloudflare serves the Rspack build as static assets. Legacy `/relaxin` URLs
redirect to the Relaxin static site at
[relaxin.owngoal.dev](https://relaxin.owngoal.dev/).
