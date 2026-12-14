// Deploy MilestoneCourt to GenLayer Studio (chain 61999) and run a demo case.
// Usage: KEY_FILE=~/.genlayer-portal/agent-wallet.key node scripts/deploy.mjs
// The key is read from disk and never printed.
import { readFileSync, writeFileSync } from "fs";
import { createClient, createAccount } from "genlayer-js";
import { studionet } from "genlayer-js/chains";
import { TransactionStatus } from "genlayer-js/types";

const keyFile = (process.env.KEY_FILE || "").replace(/^~/, process.env.HOME);
if (!keyFile) throw new Error("set KEY_FILE to the agent wallet key path");
let key = readFileSync(keyFile, "utf8").trim();
if (!key.startsWith("0x")) key = "0x" + key;

const account = createAccount(key);
const client = createClient({ chain: studionet, account });
console.log("deployer:", account.address);

async function fund(addr) {
  const bal = await client.getBalance({ address: addr }).catch(() => 0n);
  console.log("balance", addr, bal?.toString());
  if (!bal || bal === 0n) {
    const r = await client.request({ method: "sim_fundAccount", params: [addr, 100] });
    console.log("funded via sim_fundAccount:", JSON.stringify(r).slice(0, 200));
  }
}
async function fees() {
  const est = await client.estimateTransactionFees();
  return { distribution: est.distribution, feeValue: est.feeValue };
}
await fund(account.address);

await client.initializeConsensusSmartContract().catch((e) =>
  console.log("initializeConsensusSmartContract:", e.message));

const code = new Uint8Array(readFileSync("contracts/milestone_court.py"));
const deployHash = await client.deployContract({ code, args: [], fees: await fees() });
console.log("deploy tx:", deployHash);
const receipt = await client.waitForTransactionReceipt({
  hash: deployHash, status: TransactionStatus.ACCEPTED, retries: 200, interval: 3000 });
console.log("deploy status:", receipt.statusName || receipt.status);
const address =
  receipt.data?.contract_address ||
  receipt.txDataDecoded?.contractAddress ||
  receipt.recipient;
console.log("contract address:", address);
if (!address) { console.log(JSON.stringify(receipt, null, 2).slice(0, 4000)); process.exit(1); }

writeFileSync("deployment.json", JSON.stringify(
  { network: "studionet", chainId: 61999, contractAddress: address,
    deployTx: deployHash, deployer: account.address }, null, 2));

async function write(fn, args, label) {
  const hash = await client.writeContract({ address, functionName: fn, args, value: 0n, fees: await fees() });
  console.log(label, "tx:", hash);
  const r = await client.waitForTransactionReceipt({
    hash, status: TransactionStatus.ACCEPTED, retries: 200, interval: 3000 });
  console.log(label, "status:", r.statusName || r.status);
  return hash;
}

// End-to-end demo case: seller = deployer for the demo, buyer = deployer too
// is not allowed for evidence/response separation, so use a second account
// derived from a fixed demo seed ONLY as the counterparty identity.
const seller = createAccount("0x" + "11".repeat(32));

await write("create_case", [
  "Demo: documentation page for an open-source library",
  "Write and publish a getting-started documentation page for the library.",
  "1) Page publicly reachable at the evidence URL. 2) Page is documentation " +
  "for building on GenLayer. 3) Page mentions Intelligent Contracts.",
  "500 GEN (demo escrow)",
  seller.address,
], "create_case");

const sellerClient = createClient({ chain: studionet, account: seller });
await fund(seller.address);
{
  const hash = await sellerClient.writeContract({ address, functionName: "submit_evidence",
    args: ["case-1",
      "Delivered: the documentation page is live at the linked URL and covers " +
      "building Intelligent Contracts on GenLayer.",
      "https://docs.genlayer.com/"],
    value: 0n, fees: await fees() });
  console.log("submit_evidence tx:", hash);
  await sellerClient.waitForTransactionReceipt({
    hash, status: TransactionStatus.ACCEPTED, retries: 200, interval: 3000 });
  console.log("submit_evidence accepted");
}

await write("submit_response", ["case-1",
  "The page exists. Please judge strictly against the three criteria.",
  ""], "submit_response");

await write("resolve_case", ["case-1"], "resolve_case");

const finalCase = await client.readContract({
  address, functionName: "get_case", args: ["case-1"] });
console.log("final case:", JSON.stringify(finalCase, null, 2));
const stats = await client.readContract({ address, functionName: "get_stats", args: [] });
console.log("stats:", JSON.stringify(stats));
