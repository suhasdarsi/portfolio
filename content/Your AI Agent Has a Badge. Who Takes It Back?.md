---
slug: "your-ai-agent-has-a-badge-who-takes-it-back"
description: "AI agents hold API keys, OAuth grants and cached sessions. Deleting the agent does not revoke any of them. What offboarding actually requires."
line: "Deleting an agent does not revoke its keys, grants or sessions."
pubDate: "2026-11-29"
topics: ["AI Security"]
stage: "budding"
short: "Who takes back the badge"
series: "Agents at machine speed"
---

An employee who quits gets a badge taken at the door. An AI agent that should be retired keeps three API keys, two OAuth grants and a cached session that nobody wrote down.

**The short answer: deleting an agent from a console does not revoke its access.** It stops the console from showing the agent. It does not touch the credentials the agent was issued, the ones it delegated to sub-agents, or the ones sitting cached in a session that has hours left on its clock.

This follows [[Cybersecurity Was Built for Human Speed]], which argued that attackers move in minutes while approvals take hours, and [[Questions Boards Should Ask About AI Agent Security]], which asked how fast a company can stop one agent without stopping the business. Here is the part both left open: stopping the agent is one action. Finding everywhere it left a copy of itself is the actual job.

## The short version

1. **Removal is not revocation.** Deleting an agent record doesn't invalidate its tokens anywhere that still accepts them.[^1]
2. **A credential has more than one copy.** Parent agents delegate to sub-agents, and sub-agents cache what they were given.[^2]
3. **A kill switch is a starting point, not a guarantee.** It cuts the path you can see. It does not prove the paths you can't.[^3]
4. **Someone has to own it, by name.** Not a team, not a ticket queue.[^4]
5. **Verification is the step everyone skips.** A console that says "disabled" is a claim, not a check.[^5]

## Removal is not revocation

SecureW2 puts the distinction plainly: "removing the agent does not automatically revoke AI agent access" at every system that issued it a credential.[^1] Tokens, API keys, certificates and role bindings keep working until they expire or someone invalidates them directly. A Microsoft Entra app holding a valid session token keeps that access until the app itself revokes it, not until the agent record disappears.[^1]

That gap exists for people too. It is worse for agents, because an agent can mint its own follow-on credentials while it works, and nobody necessarily wrote those down.

```mermaid A credential issued to one agent is copied twice. The revoke signal reaches two copies and misses the third.
flowchart LR
  %% animate
  accTitle: One credential, three holders, one gap
  accDescr: A credential is issued to Agent One, which delegates a copy to Sub-agent Two, which caches a copy for Sub-agent Three. A revoke signal reaches Agent One and Sub-agent Two directly. Sub-agent Three is offline when the signal goes out, and keeps using the dead credential afterward.
  I((Credential issued)) --> A1[Agent One]
  A1 -->|delegates| A2[Sub-agent Two]
  A2 -->|caches a copy| A3[Sub-agent Three]:::alert
  V{{Revoke signal}} --> A1
  V --> A2
  A3 --> Z[Keeps working, unrevoked]:::alert
```

## The sub-agent problem

A 2026 preprint on cryptographic credential revocation for agent swarms names the mechanism behind that gap: offline sub-agents cannot check a revocation list they have no network path to, so a parent's dead credential keeps working in a child that hasn't phoned home yet.[^2] Its proposed fix is a heartbeat-bound credential: a sub-agent's access expires on its own unless a live signal keeps renewing it, so silence does the revoking instead of a message that has to arrive. It's a proposal, not a shipped product, so treat it as a direction.

## A kill switch is a starting point

Okta describes an AI kill switch as "an out-of-band security control that revokes an autonomous AI agent's credentials and session tokens across connected apps, APIs, and MCP servers," built so disabling one agent's identity doesn't lock out a human who happens to share a service account.[^3] That per-agent identity is the right design goal. Whether a given kill switch actually reaches every downstream system is a separate question from whether the product says it does, and the vendor sources here are making a claim about their own tooling, not reporting an independent test.

## Who owns the badge

Practitioner guidance splits on who should hold this job. One view: ownership sits with whoever can actually revoke the credential or delegation, not whoever requested the agent in the first place.[^4] Another: the business owner of the process the agent runs for should own the call, with security enforcing it and engineering executing it.[^4] They agree on the failure mode either way: an agent whose owner changed teams, or whose project ended, drifts into nobody's inbox, and an orphaned credential is indistinguishable from a working one until someone goes looking.

```mermaid A named owner revokes the credential at the source. Without one, the task waits for someone to notice.
flowchart LR
  %% animate
  accTitle: Who presses the revoke
  accDescr: An agent is flagged for retirement or found to be misbehaving. With a named owner, that owner revokes the credential at its issuing system within minutes. Without a named owner, the task sits unassigned until someone happens to notice the agent still has access.
  F((Agent flagged)) --> O{Named owner?}
  O -->|Yes| R[Owner revokes at the source]
  O -->|No| U[Sits unassigned]:::alert
  R --> D[Confirmed dead everywhere it was used]
  U --> S[Still working somewhere]:::alert
```

## A revocation checklist worth keeping current

| Step | What "done" looks like | What gets missed |
| --- | --- | --- |
| Parent credential | Revoked at the issuing system, not deleted from a console | Treating deletion as revocation |
| Delegated grants | Every OAuth grant, API key and certificate the agent created is listed and killed on its own | One disabled path leaves three others live |
| Cached sessions | Session tokens already held by a sub-agent are force-expired, not just blocked from renewing | A token with hours left on its clock keeps working |
| Sub-agents | Every agent spawned by the parent is found and revoked individually | An offline sub-agent with no path to a revocation list keeps running |
| Downstream trust | A test call against each connected tool fails after revocation, and someone checked | The console says "disabled" and nobody tested it |
| Owner | One named person | A team, a ticket queue, or whoever set it up a year ago |

## Frequently asked questions

**Is deleting an AI agent the same as revoking its access?**
No. Deletion removes the record. Revocation has to reach every credential the agent held or created, at the system that issued each one.

**What usually gets missed in an agent offboarding?**
Delegated credentials a sub-agent created for itself, and cached sessions that still have time left before they'd expire naturally.

**Does a kill switch solve this?**
It solves the part it can see: the agent's own primary credential. Whether it reaches everything the agent delegated to is a question you have to test, not assume.

**Who should own revoking an agent's access?**
Whoever can actually invalidate the credential at its source. Naming that person before the agent is deployed is cheaper than finding them during an incident.

## Where to start

Pick one agent your team already runs and ask: if we revoked it right now, what would still be alive in ten minutes? If nobody can answer, that is the gap to close first.

A note from me: this is the problem we work on at [SuperAlign](https://superalign.ai), where I am co-founder, mainly finding the AI agents, MCP servers and extensions running on company devices and what each can reach. If the revocation question is the hard one for you, I am happy to talk: contact@superalign.ai.

---

## References

[^1]: SecureW2, "Removal Is Not Revocation: How to Revoke AI Agent Access," Amanda Tucker, 20 October 2026. https://securew2.com/blog/ai-agent-removal-vs-revocation (removal vs. revocation distinction, cached credentials, Entra token retention). Vendor source; read in full.
[^2]: Saurabh Deochake, "Heartbeat-Bound Hierarchical Credentials: Cryptographic Revocation for AI Agent Swarms," arXiv preprint, 2026. https://arxiv.org/pdf/2605.20704 (offline sub-agents and revocation-list reachability, heartbeat-bound credential proposal). Academic preprint; I read the title, abstract framing and metadata, not a verified evaluation of the results, and could not confirm a SentinelOne affiliation some search summaries attached to it.
[^3]: Okta, "What is an AI kill switch?" 4 November 2026. https://www.okta.com/blog/ai/ai-agent-kill-switch-guide/ (kill switch definition, per-agent identity design, shared service account risk). Vendor source; read in full. Okta's own support documentation describes a more limited, manual process today, which was read only from a search summary.
[^4]: Non-Human & AI Identity Management Group, FAQ pages on AI agent offboarding ownership. https://nhimg.org/faq/who-should-own-offboarding-when-an-ai-agent-is-retired-or-replaced/ and https://nhimg.org/faq/who-should-own-review-and-offboarding-for-service-accounts-and-ai-agents/ (ownership models, named-owner recommendation, orphaned agents). Industry publication, not a standards body; read from search summaries.
[^5]: Lumos, "How to Offboard AI Agents and Prove Their Access is Revoked." https://www.lumos.com/identity-matters/offboarding/ai-agent-offboarding (verification as a distinct step from revocation). Vendor source; read from a search summary.
