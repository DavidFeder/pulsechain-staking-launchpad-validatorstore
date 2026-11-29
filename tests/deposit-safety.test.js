const assert = require("assert");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
global.ethers = require(path.join(root, "ethers.umd.min.js"));
const safety = require(path.join(root, "deposit-safety.js"));

function executionCredentials(addressHex) {
  return "0x01" + "0".repeat(22) + addressHex.replace(/^0x/, "").toLowerCase();
}

const address = "3693693693693693693693693693693693693693";
const credentials = executionCredentials(address);
const details = safety.withdrawalDetails(credentials);
assert.strictEqual(details.kind, "execution");
assert.strictEqual(details.address, "0x" + address);

const sameWallet = safety.withdrawalLabel(credentials, "0x" + address);
assert.strictEqual(sameWallet.tone, "info");
assert.ok(sameWallet.text.includes("connected wallet"));
assert.ok(!sameWallet.text.includes("not the connected wallet"));

const otherWallet = safety.withdrawalLabel(credentials, "0x0000000000000000000000000000000000000001");
assert.ok(otherWallet.text.includes("not the connected wallet"));

assert.strictEqual(safety.withdrawalDetails("0x" + "00".repeat(32)).kind, "bls");
assert.strictEqual(safety.withdrawalDetails("0x1234").kind, "invalid");
assert.strictEqual(safety.withdrawalDetails("0x01" + "11".repeat(11) + address).kind, "other");
assert.strictEqual(safety.withdrawalLabel("", "").tone, "warn");
assert.strictEqual(safety.PULSE_CHAIN_ID, "0x171");
assert.strictEqual(safety.DEPOSIT_VALUE_PLS, "32000000");
assert.strictEqual(safety.cleanHex("ab").toLowerCase(), "0xab");

const good = {
  pubkey: "ab".repeat(48),
  withdrawal_credentials: credentials,
  signature: "cd".repeat(96),
  deposit_data_root: "ef".repeat(32),
  deposit_message_root: "11".repeat(32)
};
assert.strictEqual(safety.depositIsSendable(good), true);
assert.strictEqual(safety.depositIsSendable(Object.assign({}, good, { deposit_data_root: "" })), false);
assert.strictEqual(safety.depositIsSendable(Object.assign({}, good, { signature: "cd".repeat(95) })), false);
assert.strictEqual(safety.depositIsSendable(null), false);

const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
assert.ok(!html.includes("cdn.tailwindcss.com"));
assert.ok(!html.includes("maxFeePerGas"));
assert.ok(!html.includes("maxPriorityFeePerGas"));
assert.ok(html.includes('href="app.css"'));
assert.ok(html.includes("deposit-safety.js"));
assert.ok(html.includes("gasLimit: 250000"));
assert.ok(html.includes('APP_VERSION = "1.2.5"'));
assert.ok(html.includes('"https://rpc.pulsechain.com"'));
assert.ok(html.indexOf('"https://rpc.pulsechain.com"') < html.indexOf('"https://pulsechain-rpc.publicnode.com"'));
assert.ok(html.includes('"https://rpc-beacon.pulsechain.com"'));
assert.ok(html.includes("https://otter.pulsechain.com"));
assert.ok(!/g4mm4/i.test(html));
assert.ok(!html.includes("gigatheminter"));
assert.ok(!html.includes("rpc.pulsechain.com/beacon"));
assert.ok(html.includes("DepositSafety.PULSE_CHAIN_ID"));
assert.ok(html.includes("parseEther(DepositSafety.DEPOSIT_VALUE_PLS)"));

for (const file of ["START.sh", "START.bat", "Start.command"]) {
  const text = fs.readFileSync(path.join(root, file), "utf8");
  assert.ok(text.includes("--bind 127.0.0.1"), file + " does not bind localhost");
}

const docker = fs.readFileSync(path.join(root, "Dockerfile"), "utf8");
assert.ok(docker.includes("app.css"));
assert.ok(docker.includes("deposit-safety.js"));

const css = fs.readFileSync(path.join(root, "app.css"), "utf8");
for (const rule of [".bg-black", ".text-cyan-300", ".from-purple-600", ".text-\\[10px\\]", ".max-w-\\[11rem\\]"]) {
  assert.ok(css.includes(rule), "missing " + rule);
}

console.log("deposit safety checks passed");
