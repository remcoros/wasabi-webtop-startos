# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

## This repo

- **Change the desktop, its autostart or the seed config in [remcoros/wasabi-webtop](https://github.com/remcoros/wasabi-webtop), then bump the tag here** — this repo has no Dockerfile and only pulls `ghcr.io/remcoros/wasabi-webtop`.
- **Review a `bitcoin-core-startos` bump's `package-lock.json` diff as code** — `otherConfig` and `generateRpcUserDependent` ship in the bundle. Keep the Git dependency on the shared `next/32.x` line because npm can hoist one copy across consumers with different branch pins. The runtime compatibility range is defined in `startos/dependencies.ts`.
- **Re-check `wasabiConfigVersion` against upstream's `PersistentConfigManager.DefaultMainNetConfig` on every version bump** — a real schema change must not be relabelled away by the seed repair in `main.ts`.
