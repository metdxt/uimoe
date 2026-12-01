# Releasing uimoe

The published package is small (≈66 kB tarball) and contains only what a consumer needs:
`dist/` (bundle + CSS + `.d.ts`), `src/styles/` (for importing single files),
`README.md`, `LICENSE`, `DESIGN.md`. Everything else — docs, tests, scripts — stays in the repo.
`package.json` `files` controls this; `npm pack --dry-run` prints exactly what ships.

## One-time setup

The package is published as **`@metdxt/uimoe`**. The unscoped name `uimoe` was
attempted first and npm rejected it (`403 … Package name too similar to existing
package mime`); the scope sidesteps that similarity heuristic and is bound to the
account, so it cannot collide later. Scoped packages always need
`--access public` on the first publish.

If you ever want an unscoped name, `moeui`, `uimoe-ui` and `uimoe-js` were free at
the time of writing — but check the same similarity rule before committing to one.

```sh
npm login                      # or: npm login --auth-type=web
npm whoami                     # should print your username
```

For CI publishing, create an automation token on npmjs.com
(*Access Tokens → Generate New Token → Granular/Automation*) and store it as the
`NPM_TOKEN` repository secret. Optionally configure **Trusted Publishing**
(package settings → *Trusted Publisher* → GitHub Actions, workflow `publish.yml`),
after which the token is not needed at all.

## Every release

```sh
pnpm typecheck && pnpm test           # 45 tests
npm version patch                     # or minor / major — bumps package.json + git tag
pnpm build                            # regenerates dist/ (prepublishOnly does this too)
npm publish --access public           # add --dry-run first if you want to look
git push --follow-tags                # publishes the tag; the workflow publishes to npm
```

`prepublishOnly` already runs `typecheck → test → build`, so a broken build
cannot be published by accident.

> **Provenance is a CI-only feature.** `npm publish --provenance` needs an OIDC
> identity provider, so it only works inside a supported CI runner (GitHub Actions,
> GitLab). Running it — or leaving `provenance: true` in `publishConfig` — on a
> laptop fails with `EUSAGE Automatic provenance generation not supported for
> provider: null`. That is why `publishConfig` only sets `access: public` and the
> workflow passes `--provenance` itself. Publish from CI to get provenance, or
> publish locally without it.

Prefer letting CI do it: push a `v*` tag and `.github/workflows/publish.yml`
runs the checks and publishes with a signed provenance statement
(the “Published with provenance” badge on npm).

## Checking the artifact before it goes out

```sh
npm pack                                   # writes uimoe-<version>.tgz
npm pack --dry-run                         # list contents only
mkdir -p /tmp/consumer && cd /tmp/consumer
npm init -y && npm i /path/to/uimoe-0.1.0.tgz vite typescript
```

Then use it like a real consumer — the things worth re-checking are the ones that
have broken before:

1. `import '@metdxt/uimoe/css'` + `import { toast } from '@metdxt/uimoe'` in a Vite/Webpack app —
   styles arrive and `<moe-*>` elements upgrade.
2. `npx tsc --noEmit` in the consumer project — the shipped `.d.ts` must not
   reference a `.css` file (that is why `src/index.ts` is CSS-free and
   `src/lib.ts` is the bundle entry).
3. `import { renderCounter } from '@metdxt/uimoe/svg'` in plain Node — no DOM required.

## Versioning

uimoe follows semver. Before 1.0, breaking changes to class names, custom-element
attributes or token names bump the **minor** version; additive changes bump the
**patch**. Anything that changes the visual language should be called out in the
release notes, since people pin screenshots of it.

## After publishing

- The docs demo (https://metdxt.github.io/uimoe/) is deployed separately by
  `pages.yml` and does not need a release.
- CDN links work immediately: `https://cdn.jsdelivr.net/npm/@metdxt/uimoe/dist/uimoe.css`
  and `https://cdn.jsdelivr.net/npm/@metdxt/uimoe/dist/uimoe.js`.
