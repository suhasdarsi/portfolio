---
description: "Microsoft 365, Anthropic, OpenAI and AWS all had outages in one November week. Only some were linked. What they shared, and the 48-hour plan boards need."
line: "What the November outages shared, and the 48-hour plan boards need."
topics: ["AI Security"]
stage: "seedling"
short: "Hubs down in one week"
pubDate: 2026-12-07T18:01:05-08:00
---

Days before I published [[Your AI Vendor Is Your Biggest Hub]], the hubs had a bad week. Between 12 and 17 November 2026, Microsoft 365, Anthropic, OpenAI, AWS, Workday, JPMorgan Chase and others all reported disruptions. It looks like one event. It was not, and the difference matters more than the headline.

This post sorts the week into three piles: what was connected, what only happened at the same time, and what nobody has explained. Then it asks what a board should have ready for the next one.

## What failed, and when

Times are UTC unless I say otherwise. I took the timeline from the Cloud Security Alliance's [19 November research note](https://labs.cloudsecurityalliance.org/research/csa-research-note-correlated-outages-ai-platform-concentrati/) and checked the Anthropic, AWS and press pages it cites.

- **Microsoft 365, 12–13 November.** The outage began around 16:20 on the 12th and ended around 16:10 on the 13th.[^1] It hit Exchange Online, Outlook, Teams and Copilot, and, per the CSA citing CIO, parts of Defender and Purview.[^8]
- **Anthropic's Microsoft 365 connector, 12–13 November.** Anthropic's status page puts impact from 16:03 on the 12th to 16:40 on the 13th.[^3] That starts a little before Microsoft's reported 16:17–16:20. The CSA puts this down to detection versus declared-impact timestamps, which is its inference.[^8]
- **OpenAI's Microsoft 365 connector.** OpenAI reported elevated errors from the 12th, resolved early on the 14th. I know this only second-hand, from a third-party mirror of its status page whose clock times carry no time zone, so I give dates only.[^4]
- **Anthropic's own services, 13 November.** Two incidents, 09:58–11:58 and 13:09–15:38. The first was sign-in trouble on claude.ai and Claude Code. The second degraded claude.ai, the API, Claude Code and connectors, and scheduled tasks ran more than two hours late with some skipped.[^5][^6] The CSA counts at least seven Anthropic incidents that week. I looked at three.[^9]
- **AWS us-east-1, 15 November.** On the day, Dr. Web reported failed sign-ins through IAM Identity Center, failed new-account sign-ups and problems with AWS's Kiro tool. The CSA says sign-ins, sign-ups and some network connections failed for about three hours.[^7]
- **Workday, 13–14 November, and JPMorgan Chase, 16 November.** Both had outages in the same stretch, along with an FAA ground stop and a United Airlines delay.[^8][^9]

## What was connected

One chain is clear. Microsoft's own preliminary review names three factors: a defect that arrived in a July update to its gateway servers, extra traffic after Teams failed over onto the Exchange Online gateways about 15 hours earlier, and nearly 14% of gateway capacity already out of service for an unrelated reason.[^1] Microsoft's Charles Lamanna described "a cascading failure from server to server."[^2] The CSA adds a point I find striking: the failover and the redirecting of traffic, both built for resilience, helped spread the failure.[^8]

Anthropic's connector is the second link in that chain. Its status page says the errors were "caused by a Microsoft 365 service incident."[^3] That is a vendor naming its upstream cause in public, and it is the cleanest evidence in the whole week.

OpenAI's connector failed over the same period. But OpenAI gave no cause that I could find. The link is timing, not evidence. I would call it very likely, and not proven.

## What only happened at the same time

This is the part the headlines blur.

- **Anthropic's two own incidents on 13 November** have no published cause. The CSA says nothing in the public record links them to the Microsoft outage.[^8] So I treat them as unexplained, not as fallout.
- **AWS on 15 November** gave no cause either. Nobody with evidence has linked it to the others.[^7]
- **Workday** said a disaster-recovery maintenance check let services in its recovery site "unexpectedly connect to Production databases," and that it was not a security incident.[^9] That is its own cause, not Microsoft's.
- **JPMorgan Chase** blamed a software bug in on-premise hardware. Other banks were affected only through their transactions with Chase.[^9] I know both cases through the CSA, not from the companies.
- **Attackers.** On 17 November the US Director of National Intelligence said agencies saw no sign of a coordinated cyberattack. The CSA found every published cause was internal, and calls an anonymous claim that AI-discovered patches caused the outages "unverified".[^9] Some root causes are still preliminary.

I am not saying there was no common cause. I am saying the public sources do not support one.

## The hidden dependencies

The week is still a hub story, just not the one about a single shared failure. It shows where the dependencies sit.

1. **A connector is only as available as the thing it connects to.** A company that used Claude or ChatGPT to read Outlook, calendars and SharePoint lost that function when Microsoft failed, whichever model it used. The CSA put it in one line: "Swapping the model does not swap the mailbox."[^8] Two AI vendors, one hidden supplier.
2. **Your sign-in can live in one region.** AWS documents that IAM Identity Center keeps its configuration in the region where it was enabled, and replicates only if you set that up.[^10] Dr. Web notes that a company running workloads in Frankfurt could still be locked out if Identity Center sits in us-east-1.[^11] I have not tested this.
3. **Scheduled and unattended work fails quietly.** Anthropic said scheduled tasks ran late and some runs were skipped. A person notices a chat that won't load. Nobody notices an agent that never ran.
4. **Security tools may have been in the blast radius.** The CSA, citing CIO, says the Microsoft failure touched Defender and data-loss controls too.[^8] If an agent acts while those are degraded, it acts with less protection.

## What I would have ready for the first 48 hours

The point of the CSA note and of [[The Cascade Risk of Hub-to-Hub AI Networks]] is the same: you plan for the hub, not just for the vendor. [[Small World Networks and the Power of Hubs]] explains why a few nodes carry so much of the load.

![One AI workflow in five layers: identity, model, connector, data, scheduler. Two rival AI vendors sit on top; the connector layer under both depends on the same Microsoft service.](illustrations/outage-layers.svg)

**Before an incident**

- **Map each AI workflow in five layers:** identity, model, connector, data, scheduler. Mark any layer two workflows share. That is a correlated risk, even if the vendor names differ.
- **Pick a degraded mode per workflow:** pause, queue, or hand to a person. Write it down.
- **Check where your sign-in lives** and whether it is replicated, and keep one emergency account that does not depend on it.
- **Ask suppliers which upstream platforms their connectors depend on,** and whether they report skipped scheduled runs.

**In the first 48 hours**

- **Hour 0–4:** decide who calls it, and tell business owners which functions are paused. Do not wait for the vendor's cause.
- **Hour 4–24:** switch to the degraded mode. No unbounded retries. The CSA's baseline is bounded retries with backoff, and tool responses that distinguish "no results" from "dependency unavailable".[^8] It also says there is no public evidence that agent traffic worsened the Microsoft outage.[^8]
- **Hour 24–48:** when service returns, reconcile before you trust it. Check logs for skipped, late or empty runs, re-run what mattered, and look hardest at agents that sent messages or made access decisions while security controls were degraded.
- **If it runs past 24 hours:** this is my addition, not the CSA's. Keep the degraded mode, name one owner to decide between waiting and switching supplier, and tell customers what is paused.

## The short version

The week did not prove the hubs fail together. It proved something narrower and more useful: two rival AI products can sit on the same hidden supplier, and sign-in, scheduling and security controls can sit there too. Concentration is better measured by shared layers than by vendor count.

A board that asked "which of our AI functions stop if Microsoft stops?" the week before would have had a starting point on the 12th.

---

## References

[^1]: BleepingComputer, [Microsoft says months-old bug caused global Microsoft 365 outage](https://www.bleepingcomputer.com/news/microsoft/microsoft-says-months-old-bug-caused-global-microsoft-365-outage/), 16 November, reporting Microsoft's preliminary post-incident review. A final report was promised. I did not find Microsoft's own page.
[^2]: ITPro, [Microsoft 365 outage: company exec lifts lid on the cascading failure](https://www.itpro.com/software/microsoft/microsoft-365-outage-company-exec-lifts-lid-on-the-cascading-failure-that-caused-lengthy-disruption), 16 November, relaying Charles Lamanna's account.
[^3]: Anthropic status, [Elevated errors affecting the Microsoft 365 connector](https://status.claude.com/incidents/sqn3fg1l96dl).
[^4]: OpenAI incident 160452, through a [third-party mirror](https://pulsetic.com/status/openai/incidents/160452/), as cited by the CSA. I have not opened it or OpenAI's own page.
[^5]: Anthropic status, [Elevated errors on claude.ai, Claude Code, and platform.claude.com](https://status.claude.com/incidents/nn11wk485zfn).
[^6]: Anthropic status, [Elevated errors on claude.ai, the Claude API, and Claude Code](https://status.claude.com/incidents/34wq7gxnxvvm).
[^7]: [Dr. Web](https://www.drweb.de/aws-stoerung-us-east-1-identity-center/), 15 November, gives the start (13:38 CET) and the affected services but no end time or cause. The three-hour length and the network errors come from the CSA note.[^8] AWS gave no cause. I did not see AWS's own Health Dashboard entry.
[^8]: CSA, [Five Days, Four Platforms](https://labs.cloudsecurityalliance.org/research/csa-research-note-correlated-outages-ai-platform-concentrati/), 19 November.
[^9]: CSA, [The November Outage Cluster](https://labs.cloudsecurityalliance.org/research/csa-research-note-november-outage-cluster-correlated-fragili/), 18 November. A secondary analysis of news reports. I did not open Workday's, Chase's or the DNI's own statements.
[^10]: AWS, [IAM Identity Center Region data storage and operations](https://docs.aws.amazon.com/singlesignon/latest/userguide/regions.html).
[^11]: Dr. Web, as above, a German trade site; the point about Frankfurt is theirs.
