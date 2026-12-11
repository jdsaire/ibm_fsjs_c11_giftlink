# scripts

Small helper scripts shared by every package in the repo. This folder isn't in the course template; it exists so version checks and environment initialization stay centralized in one place.

- [`check-node.mjs`](check-node.mjs) stops any install, start, build, or test that isn't running on Node 26, with a message that says how to switch.
- [`setup-env.mjs`](setup-env.mjs) generates local git-ignored `.env` files from each `.env.sample` when absent.
