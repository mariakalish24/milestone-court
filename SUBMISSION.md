# Portal submission text (paste into Submit contribution)

**Category:** Projects (generic builder contribution, no Discord role required)

**Title:**
Milestone Court — Internet Court adjudication for freelance milestone escrow

**Description:**
Milestone Court is a working Internet Court demo for the most common escrow
dispute in freelance and agent-to-agent work: did the delivered work meet the
agreed acceptance criteria, and how much of the escrowed milestone has the
seller earned?

A buyer files a case with explicit acceptance criteria, the seller submits
deliverable evidence (statement + URLs), the buyer responds, and then the
GenLayer Intelligent Contract adjudicates: every validator independently
fetches the evidence pages, weighs both sides against the criteria with an
LLM, and the verdict is accepted only if validators agree on the outcome
category and the payment split (within ±10 points) under a custom equivalence
principle. The on-chain verdict records seller_full / seller_partial /
buyer_refund / needs_more_evidence, the seller's earned percentage, reasoning,
and a criteria met/missing breakdown — ready for an escrow contract or payment
rail to settle from.

The repo includes the Python Intelligent Contract, a single-page frontend
(genlayer-js, wallet connect, live court docket with split bars and case
timelines), and a deploy script that deploys to GenLayer Studio and runs an
end-to-end demo case through a real verdict. GenLayer is central: the decision
depends on live web evidence and subjective natural-language criteria, which
only Intelligent Contracts can judge trustlessly.

**Links:**
- GitHub repo: https://github.com/mariakalish24/milestone-court
- Live demo: https://mariakalish24.github.io/milestone-court/
- Contract (GenLayer Studio, chain 61999): 0xb85bb1e4b35C1EC4789f8b64FaB26C4bC51E40D9
- Deploy tx: 0xcc6d30b169631c91fe23305061430fd21a2b9690f5763f7f57bd1e3655b3f634
- Demo case resolution tx: 0xb9bc38e03c7080c8835dfeee1ed233558b120387c800ce16ec6faa53a538c8ce
- Explorer: https://explorer-studio.genlayer.com/address/0xb85bb1e4b35C1EC4789f8b64FaB26C4bC51E40D9
