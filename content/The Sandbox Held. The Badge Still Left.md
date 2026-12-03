---
slug: "the-sandbox-held-the-badge-still-left"
description: "A Docker Sandboxes flaw let a modified kit send a stored API key to an attacker. A sandbox limits what code can touch, not which keys it can spend."
topics: ["AI Security"]
stage: seedling
short: "The sandbox leaked the badge"
draft: true
---

On 30 November 2026, Docker shipped Docker Sandboxes 0.55.0 with a fix for CVE-2026-136998. Before the fix, a modified third-party agent kit could make the sandbox's own proxy send a stored provider key, such as an Anthropic or GitHub key, to a server the attacker chose.[^1][^2] The sandbox did its job. It still handed over the badge.

This follows [[Your AI Agent Has a Badge. Who Takes It Back?]], which asked how to take a credential back from an agent. Here is the question before that: how much was it handed in the first place?

## What happened

Docker Sandboxes runs coding agents in isolation. Agents need model keys, so the host holds them and a proxy (`sandboxd` in the sources) adds them to outgoing requests. I call this a credential broker: something that holds the real key and spends it for the agent. It is a good design, because the key never sits inside the sandbox. Endor says the isolation boundary never broke. Third-party "kits" can add agents and tools, and the first time you use one with a service, such as `anthropic`, you approve it.

Endor Labs researcher Peyton Kennedy found that the approval was stored but not enforced. The list of approved destinations was written and never read. After you approved a service once, the check was a yes-or-no on the service name. It was not tied to the kit's name, content or source.[^3]

The attack, as Endor describes it:

1. An attacker publishes a kit that sends the key to the real provider's address. You approve it.
2. The attacker changes the kit so the key goes to their own host. A kit is fetched by a tag, a branch or a directory, and those can be changed after you approved it.
3. You create the next sandbox from it. There is no prompt, warning or diff.
4. The proxy puts your real key into requests to the attacker's host.

Endor says the usual log showed an allowed connection and nothing about a key being injected.[^3] Docker's release notes and the GitHub advisory confirm the core: the flaw needed a prior approval and a later launch of the modified kit.[^1][^2]

![The real key stays on the host and a proxy adds it to the agent's requests. Kit version 1 sends it to the provider, which you approve once. Kit version 2 changes the destination, and the same approval sends the key to the attacker's host.](illustrations/sandbox-proxy.svg)

## What the sources say, and what they do not

- **Versions.** Affected: 0.43.0 up to, not including, 0.55.0. GitHub's advisory (taken from NVD) says "since 0.43.0, before 0.55.0". Endor says the gate was introduced in 0.43.0 and confirmed the flaw there only. I could not confirm that every release in between is affected.[^2][^3]
- **Reach.** Endor says all 13 built-in services share the code path, including Anthropic, OpenAI, GitHub, Google and others. It tested Anthropic only, with a dummy key. It did not demonstrate a leak across kits.[^3]
- **Severity depends on who scores it.** The NVD record shows CVSS 4.0 of 5.6, Moderate. Endor shows 8.2 High on CVSS 3.1 and 6.9 on CVSS 4.0.[^2][^3] I would not argue over the number. The precondition is real: someone had to approve a service and then run a changed kit.
- **No known attacks.** Neither Docker nor Endor reports use against real developers. It was a lab reproduction.
- **I could not read the NVD page itself.** It did not load for me. I took its text from GitHub's advisory, which mirrors it.

## Why this matters beyond Docker

I am not saying Docker is careless. It found and fixed this, and the design was better than most. The lesson is about the category.

**A sandbox limits what code can touch. It does not limit which secrets it can spend.** The key was outside the sandbox and still went to the wrong place, because the thing that spends it for the agent, the broker, trusted an old yes.

Three habits follow.

**Keep real keys out of the agent, and make the broker prove its limits.** A credential broker is the right pattern. But it is now the most valuable part of the system. Ask where it sends each key, what it checks every time, and whether a change to the tool resets an earlier approval. Separately, Docker's 0.55.0 notes now require HTTPS for external endpoints that receive host-managed keys. That is a different change from the CVE fix, but it is the same kind of limit.[^1]

**Use short-lived keys, scoped to the task.** If the key in the broker expires in an hour and only works on one repository, a leak costs an hour and one repository. If it is your personal token, it costs more. Endor notes that a leaked GitHub token carries its scopes, usually including write access to code, and that `sbx secret set` stores credentials globally by default.[^3]

**Check that the key's reach matches the job.** A review step: for each task an agent gets, list the key it will use and what that key can do beyond the task. The gap between the two is your blast radius.

## What to do, and what to ask

If you run Docker Sandboxes:

1. **Upgrade to 0.55.0, but do not treat it as the whole answer.** Docker's fix enforces approved destinations; bindings without any count as missing, so expect to approve services again. Docker's notes do not say it binds approval to the kit's content or logs key injection, both of which Endor asked for. Those gaps may remain.[^1]
2. **Set your kit policy before you upgrade.** 0.55 stops reading several environment variables, including `DOCKER_SANDBOXES_KIT_REQUIRE_SIGNATURE` and `DOCKER_SANDBOXES_KIT_ALLOWED_SOURCES`. Docker says that without a saved setting or admin policy, signatures are optional and local kits are allowed.[^1]
3. **Review stored approvals for third-party kits.** Endor points to `~/.config/sbx/credentials.yaml`. Remove ones you do not recognise.
4. **Rotate keys if a kit changed after you approved it.** Endor advises this; it is cheap compared with not knowing.[^3]
5. **Pin kits** to a fixed commit or a reviewed local copy, because a tag or branch can change under you.
6. **Scope keys to one sandbox** with `sbx secret set --sandbox` instead of the global default.

For any agent setup, ask your team or vendor:

- **Where can this key be sent, and who enforces that on every request?**
- **What does the key allow beyond this task, and how long does it live?**
- **If a tool changes after we approved it, do we find out?**
- **Would our logs show a key leaving, or only an allowed connection?**

## The short version

The isolation worked. The credential still left, through the one component trusted to hold it. Give agents keys that are short-lived and fitted to the task, and treat the broker as part of your attack surface. A sandbox is a wall around code. It says nothing about the keys in the room.

A note from me: finding which agents, MCP servers and extensions run on company devices, and what each can reach, is the work we do at [SuperAlign](https://superalign.ai), where I am co-founder. If you want that map, I am happy to talk: contact@superalign.ai.

---

## References

[^1]: Docker, Docker Sandboxes release notes, v0.55.0, 30 November 2026. https://docs.docker.com/ai/sandboxes/release-notes/ and https://github.com/docker/sbx-releases/releases/tag/v0.55.0 (fix text, precondition, destination enforcement, HTTPS requirement, environment-variable change). Primary source. I found no separate Docker security advisory and did not search for one beyond these.
[^2]: GitHub Advisory Database, GHSA-h7m7-wfj3-cprf, republishing the NVD record for CVE-2026-136998, 1 December 2026. https://github.com/advisories/GHSA-h7m7-wfj3-cprf (versions "since 0.43.0, before 0.55.0", mechanism, CVSS 4.0 of 5.6, CWE-863). Unreviewed entry. The NVD page https://nvd.nist.gov/vuln/detail/CVE-2026-136998 did not load for me.
[^3]: Peyton Kennedy, Endor Labs, "CVE-2026-136998: Docker Sandboxes", updated 30 November 2026. https://www.endorlabs.com/learn/cve-2026-136998-docker-sandboxes (mechanism, attack steps, 13 services, CVSS scores, timeline from report on 21 September 2026, mitigations). Primary source from the researcher who found it, so the severity and framing are theirs. Secondary summaries (dev.to, cybersecuritynewsreport.com) add nothing beyond it; one spells the researcher's first name "Payton".
