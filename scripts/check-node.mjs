// Stops any install, start or test that runs on a Node other than 26.
// npm runs this before those scripts (see "preinstall", "prestart", "pretest" in each package.json).
const major = Number(process.versions.node.split('.')[0]);

if (major !== 26) {
  console.error(
    `GiftLink needs Node 26 (found v${process.versions.node}). Run: fnm use 26`
  );
  process.exit(1);
}
