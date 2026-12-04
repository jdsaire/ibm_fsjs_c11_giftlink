# scripts

Small helper scripts shared by every package in the repo. This folder isn't in the course template; it exists because the Node version guard is used by four `package.json` files, and one copy is easier to keep correct than four.

- [`check-node.mjs`](check-node.mjs) stops any install, start or test that isn't running on Node 26, with a message that says how to switch.
