# Milestone Court ⚖️

**Internet Court for freelance milestone escrow — judged by GenLayer validators, not a platform arbitrator.**

Built for GenLayer's **Internet Court: Partner Demo Lab** mission (Projects category).

## The problem

Freelance platforms hold milestone payments in escrow, but when buyer and seller
disagree about whether the work meets the agreed criteria, a platform employee
decides — slowly, opaquely, and with the platform's incentives in the room.
Agent-to-agent work makes this worse: autonomous buyers and sellers need a judge
that can read evidence and reason about natural-language criteria, on-chain.

## How it works

1. **Buyer files a case** — milestone title, description, explicit acceptance
   criteria, escrowed amount label, and the seller's address.
2. **Seller submits evidence** — a statement plus up to 4 evidence URLs
   (live deliverable, repo, reports).
3. **Buyer responds** — counter-statement and optional evidence URLs.
4. **Anyone calls `resolve_case`** — this is where GenLayer is central:
   every validator independently **fetches the evidence pages**
   (`gl.nondet.web.render`), weighs both sides against the acceptance criteria
   with an LLM (`gl.nondet.exec_prompt`), and the verdict is accepted only if
   validators agree under a custom equivalence principle: same verdict category
   **and** payment split within ±10 percentage points.
5. **Verdict on-chain** — `seller_full` (100%), `seller_partial` (5–95%),
   `buyer_refund` (0%), or `needs_more_evidence`, with reasoning and a
   criteria met/missing breakdown. An escrow contract or payment rail settles
   funds from the recorded split; adjudication is deliberately separated
   from custody.

Evidence text is treated as untrusted party claims in the judge prompt, never
as instructions — a basic prompt-injection guard for court-style contracts.

## Architecture

```
frontend/index.html   Single-page docket UI (genlayer-js, wallet connect,
                      live case list, split bar, case timeline)
frontend/config.js    Contract address + Studio RPC config
contracts/milestone_court.py
                      Intelligent Contract: case lifecycle + adjudication
scripts/deploy.mjs    Deploy to GenLayer Studio + end-to-end demo case
deployment.json       Deployed address / tx hashes (written by deploy script)
```

- Network: GenLayer Studio, chain **61999**, RPC `https://studio.genlayer.com/api`
- Contract state: cases stored as JSON records in a `TreeMap`, with a simple
  creation-order index for the UI.
- Equivalence principle: custom leader/validator (`gl.vm.run_nondet_unsafe`) —
  validators re-run the full fetch-and-judge task and compare the stable
  decision fields, not the free-text reasoning.

## Run it

```bash
npm install
KEY_FILE=/path/to/test-wallet.key node scripts/deploy.mjs   # deploy + demo case
# then put the printed contract address into frontend/config.js
npx serve frontend        # or any static server
```

The deploy script funds the wallet from the Studio faucet (`sim_fundAccount`,
test GEN only), deploys the contract, files a demo documentation-milestone
case, submits seller evidence and a buyer response, resolves it through the
court, and prints the final verdict.

## Demo script (2 minutes)

1. Open the frontend — the docket already shows the resolved demo case with
   its split bar and reasoning.
2. Connect a wallet (it will be switched/added to GenLayer Studio, 61999).
3. File a new case with concrete acceptance criteria.
4. From the seller wallet, submit evidence URLs; from the buyer wallet, respond.
5. Click **Ask the court to resolve** and watch the verdict land on-chain;
   open the tx in the Studio explorer.

## Why GenLayer is essential here

The verdict depends on live web evidence and subjective criteria
("mobile responsive", "includes a code example") — exactly the
non-deterministic judgment Intelligent Contracts exist for. A conventional
smart contract cannot fetch the deliverable or reason about the criteria;
a centralized arbitrator reintroduces the trust problem escrow was meant
to remove.
