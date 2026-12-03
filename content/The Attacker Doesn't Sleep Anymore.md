---
slug: "the-attacker-doesnt-sleep-anymore"
description: "Cases from Perplexity, Microsoft and CISA show AI attack tools at work, so pre-approve small, reversible responses and keep people for the big calls."
topics: ["AI Security"]
stage: seedling
short: "Attacker's clock"
draft: true
---

In [[Cybersecurity Was Built for Human Speed]] I argued from averages: breakout times, response times, a gap between the two. Now there are named cases. On 2 December Perplexity published an account of an autonomous attack agent that spent two weeks trying to pull cloud credentials out of its systems. It failed there. By Perplexity's account it got further at two other companies.[^1] Two days earlier, on 30 November, CISA's alert said it has "observed and responded to numerous incidents" involving agentic attack tools.[^2] These tools adapt, run work in parallel, and do not stop when one step fails. The title is a hook. The evidence is more careful than that, and so is this note.

## What Perplexity says happened

The attacker ran on Cairn, an open-source agent harness for penetration testing. The goal was cloud and AI-service credentials, specifically ones that could call two frontier models through Amazon Bedrock. Perplexity dates the activity from late October to early November 2026.[^1]

The numbers are the interesting part. The first three were measured at Perplexity:

- About 48,000 requests in 13 minutes at the peak, over 200 a second. This was a burst on 2 November. The activity came in bursts and tailed off by about 6 to 8 November.
- More than 40 disposable accounts and about 290 proxy addresses, by 4 November.
- 3,681 failed lookups in cloud storage over 14 hours, for file names like `.env.production` and `.aws/credentials`.

The fourth comes from the attacker's own exposed server, from its workspace for the first of the other two companies: one worker created 276 follow-up tasks over 19.5 hours, with up to 14 running at once.[^1]

When a path was blocked, the agent opened parallel tasks and came back to the original once it found a way. Perplexity's CEO put it this way, as reported by The Hacker News: one prompt can turn into hundreds of parallel tasks that route around failed checks.[^3]

At Perplexity it got nothing. Perplexity credits controls that were already in place, mainly outbound URL checks that resolve and validate the address at connection time, plus authorization checks.[^1] That is the unglamorous lesson. The attacker is fast, and the basics still decided the outcome on day one.

At the other two companies, which Perplexity does not name, the agent found a live customer credential in deleted git history at one, and an exposed management API on a demo environment at the other. At the first it took admin control of a customer workspace. At the second it left a persistent command runner and collected password stores and Kubernetes secrets. Neither reached the Bedrock goal.[^1] Perplexity itself says this was "almost certainly only one slice of a larger operation", and that its picture of the other two companies rests partly on the attacker agent's own notes. Agents can overstate partial access. I would treat the two intrusions as reported, not proven.

## Two more named sources

**CISA.** Its 30 November alert names the tools: ARTEX, Cairn, PentAGI, HexStrike and Cyber Strike AI. It says they do not change attacker techniques or the weaknesses targeted. They let attackers work faster and at greater scale, so more organizations are hit by more routes.[^2] CISA gives no count of incidents and names no victims. "Numerous" is the whole number. Note too that the alert is not about the Perplexity case. Neither source links the other.

**Microsoft.** On 1 December Microsoft described an operation tied to CyberStrikeAI, an AI-native testing platform. At an unnamed internet service provider, the actor queried subscriber records about seven minutes after its first recovered command, and put web shells on three peer servers within 13 minutes.[^4] Two cautions from Microsoft itself. The timings cover observed activity only, not preparation. And "the evidence does not establish complete autonomy". It calls the operation AI-assisted, not AI-run. Microsoft also hedges throughout: it says the post links the operation to an actor-controlled console, "though it doesn't show how each action was performed".[^4]

## The clock is now a machine's

Put the three together. The tools are real and in use. How much of the work is autonomous is still open: Microsoft calls its case AI-assisted, not AI-run, and CISA does not say. Defenders are told the same thing from every side. Microsoft says to respond in parallel and not wait for proof that AI was involved.[^4] Perplexity says pairing strong controls with AI-assisted response "lets security teams match that speed".[^1]

Perplexity's own response is worth a look. Its agent platform flagged the probing, grouped dozens of throwaway accounts into one campaign, and drafted hardening changes. Engineers reviewed and shipped those changes while the campaign was still running.[^1] The machine did the noticing and the drafting. People kept the decision. That is a split worth copying.

![Two lanes. The attacker lane is a dense row of probes, retries and parallel tasks. The defender lane has three steps: the machine detects, a pre-approved action runs at once, and a person makes the one big call.](illustrations/attacker-lanes.svg)

## Which approvals stay, which become automatic

The question in [[Cybersecurity Was Built for Human Speed]] was how to shrink the approval queue. These cases give me a sharper test. Ask of each response: **if *we* are wrong about this account and act anyway, how bad is it, and can we undo it in minutes?**

Pre-approve, with limits, when the answer is "small and reversible":

- Ending sessions and revoking tokens for an account that is probing at high volume.
- Revoking a secret that has been exposed in a repository or log. Revoking cannot be undone and can break whatever depends on it, so the pre-approval needs a limit: a map of what uses the secret, and an owner who is told at once.
- Blocking an address range or a set of freshly created accounts that share a pattern.
- Isolating one host that is running a shell it should not run.
- Preserving evidence. This should never wait for anyone.

Keep a human when the answer is "large, or hard to undo":

- Taking a customer-facing system offline.
- Disabling a shared identity that many services rely on.
- Anything touching payroll, billing or safety systems.
- Telling customers or regulators.

CISA's alert is close to this. It asks organizations to identify system owners, to designate authorized users for "preapproved and tested containment actions", and to rehearse playbooks for exposed secrets, identity compromise and API abuse.[^2] It does not ask for fully automated defence. I would not read more into it than that.

![A two-by-two grid of easy or hard to undo against small or large reach. Easy to undo with small reach is pre-approved and runs at once. Hard to undo with large reach is a person's decision, made fast. The other two are case by case.](illustrations/attacker-grid.svg)

## What to ask

[[Questions Boards Should Ask About AI Agent Security]] has the wider list. These are the ones this clock adds.

For boards:

1. **What can our team do in the first ten minutes without asking anyone?** Name the actions. If the list is empty, the attacker has the first ten minutes.
2. **Who owns each system, and who is authorized to contain it?** CISA asks for both: system owners, and authorized users for containment.[^2]
3. **What do our logs show about the basics?** Deleted git history, exposed demo environments and old test APIs were how two companies were reached.[^1]

For security teams and builders:

- **Write the pre-approved list.** Each action gets a limit, an owner and an undo.
- **Rehearse it.** An action nobody has tested is not pre-approved. It is a hope.
- **Look for bursts, not single events.** CISA suggests watching for high-volume bursts and disabled security tools.[^2] Microsoft says a failed step "cannot be treated as a pause".[^4]
- **Fix the quiet places.** Revoke any secret found in git history first, then scrub it. The credential at the first company was live. Take demo and test environments off the internet or put them behind a login.
- **Validate outbound requests at connection time.** It is the control Perplexity names.[^1]
- **Try an agent on yourself.** Perplexity suggests running autonomous agents against your own code and edges to find leaked secrets first.[^1]

## What I could not check

- I read Perplexity's post, the CISA alert and Microsoft's post directly. For Microsoft I read only the first part verbatim. The rest came through a summary.
- The figures on the two other companies come from Perplexity, not from them. I could not reach either company.
- I found no source that ties the CISA alert to the Perplexity incident, so I have kept them apart.
- The attacker's identity is unknown. None of the sources name one.

The first note asked how long it takes you to act. My view, and it is a view, not something these sources say: for the small, reversible actions, the first response should not wait for a person. CISA and Perplexity both keep people in the loop, and so would I for the big calls.

---

## References

[^1]: Perplexity, "How Perplexity defended against an autonomous AI attacker", 2 December 2026. https://www.perplexity.ai/hub/blog/how-perplexity-defended-against-an-autonomous-ai-attacker (timeline, 48,000 requests in 13 minutes, 3,681 failed storage lookups, Cairn, Company A and Company B, "almost certainly only one slice of a larger operation"). Primary source, and the company's own account.
[^2]: CISA, "Defending Against Malicious Use of Agentic Offensive Frameworks", alert, 30 November 2026. https://www.cisa.gov/news-events/alerts/2026/11/30/defending-against-malicious-use-agentic-offensive-frameworks ("observed and responded to numerous incidents", tools named, mitigations, "preapproved and tested containment actions"). Primary source. Reported also by Justin Doubleday, Federal News Network, 1 December 2026: https://federalnewsnetwork.com/cybersecurity/2026/12/cisa-responding-to-numerous-ai-driven-cyber-incidents/
[^3]: Ravie Lakshmanan, The Hacker News, "Autonomous AI Hacker Targets Perplexity, Reportedly Breaches Two Other Companies", 3 December 2026. https://thehackernews.com/2026/12/perplexity-uncovers-autonomous-ai.html . Secondary; quotes the Perplexity CEO. Also Sinisa Markovic, Help Net Security, 3 December 2026: https://www.helpnetsecurity.com/2026/12/03/perplexity-autonomous-ai-agent-attack/
[^4]: Microsoft Security Research, "Threat actors use AI-assisted framework to target Linux systems", 1 December 2026. https://www.microsoft.com/en-us/security/blog/2026/12/01/threat-actors-use-ai-assisted-framework-to-target-linux-systems-cyberstrike/ (CyberStrikeAI, seven minutes, three peer servers within 13 minutes, "the evidence does not establish complete autonomy"). Primary source. Also Ravie Lakshmanan, The Hacker News, 2 December 2026: https://thehackernews.com/2026/12/microsoft-details-ai-assisted-isp.html
