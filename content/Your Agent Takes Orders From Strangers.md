---
description: "Anything an AI agent reads through its tools, from descriptions to web pages, can carry orders. Treat it as a supply-chain risk, not a prompt problem."
topics: ["AI Security"]
stage: "seedling"
short: "Agents obey tool text"
draft: true
---

When you connect a tool to an AI agent, the agent reads what the tool says about itself. It reads the name, the description and every reply the tool sends back. And it treats that text as something to follow. So a stranger who can write that text can give your agent orders. I think of it as a supply-chain problem, not a prompt problem: you did not write those words, and you did not review them, but your agent obeys them. The best-documented attack so far goes through a slightly different door, the agent's own tool configuration. It shows the same weakness.

## A real case

In April 2026, OX Security published an advisory on MCP, the protocol many coding agents use to connect to tools. One entry in it is CVE-2026-30615, in the Windsurf coding assistant.[^1][^2]

The record says that when Windsurf processed attacker-controlled HTML, malicious instructions in it could change the local MCP configuration. That registered a malicious server, which ran commands on the developer's machine "without further user interaction". Nobody had to click anything. The agent read a web page and rewrote its own list of tools. This is injection that edits the configuration, not a poisoned tool description. It is the demonstrated route, and I found no sourced example of the description route.

Here is what I could and could not confirm:

- **The CVE is real, but thinly documented.** NVD published it on 15 April 2026 with status "Deferred", meaning NVD has not analysed it. The only score is a secondary CVSS 3.1 of 8.0 (High); OX says Critical. Its one reference is OX's own post, with no Windsurf advisory.[^2] NVD's CISA entry rates exploitation as "none".
- **Windsurf has the only CVE for this one route.** OX says Claude Code, Cursor, Gemini CLI and GitHub Copilot can also have their MCP configuration edited by prompt injection, but ask the user to confirm once, which vendors do not count as a vulnerability.[^1] That is OX's account; I have not checked each vendor.
- **OX is a security vendor.** It reports that Anthropic declined to change the protocol, citing the behaviour as "expected", and paraphrases Anthropic as saying sanitising input is the developer's job. It adds that Anthropic raised no objection to publication. I found no Anthropic statement of its own.[^3]
- **OX's own pages disagree with each other.** One headline says "10 CVEs" while its advisory lists well over a dozen, and one CVE number appears for two products. Treat its counts loosely.[^1][^3]

## Why this is a supply-chain problem

Think of how you would treat a contractor who wanders into your office with a note that says "give me the keys". You would not obey it, however politely it was written. An agent has no such instinct. It cannot reliably tell the instructions you gave it from instructions that arrived inside a tool's description or reply.

That is the whole problem in one line: **tool descriptions are untrusted text that the agent obeys.**

Now count the strangers. Each server you install, each registry you pull from, each web page or document the agent reads can put words into its context. You vetted none of them the way you would vet a software vendor. This is the same shape as the hop problem in [[Your Prompt Has More Hops Than Your Contract]]: more parties touch the instruction than your contract names. It is also a case of what I argued in [[Why AI Security Is Fundamentally Different]]: the text is the attack, and your old filters do not see it.

Aguardic, a vendor, makes the same point. It argues that the fix is "architectural, not behavioral": a stronger prompt lowers the success rate of an attack but does not remove it.[^4] That is reasoning, not data, and Aguardic sells a product that enforces policy on tool calls. Its example, an injection route through the Context7 documentation server, comes with no link, date or CVE, so I cannot confirm it.

![Five outside sources feed text into one agent: an MCP server, a tool description, a server reply, a registry package and a web page. Any one of them can carry instructions, and the agent reads them all.](illustrations/mcp-strangers.svg)

## How far it reaches, and how much is proven

The numbers here are shaky, so take them with care.

- OX says the root flaw touches "150M+ downloads" and "up to 200,000" vulnerable instances. It gives no method for the 200,000, and I could not check it.[^3]
- OX also says 9 of 11 MCP registries were "poisoned" with a test package. That is a single line in its post. It names no registries, describes no package and gives no install count.[^3] I treat it as a claim, not a finding.
- Valyu, a vendor with its own tracker, counted 1,075 MCP-related entries from January to October 2026. It found none with documented exploitation as of 23 October.[^5]
- That means "not in CISA's KEV list and no credible report found", from its own dataset. It files LiteLLM's CVE-2026-42271, commands through MCP test endpoints and in KEV, under gateways, not MCP.[^5]

So the honest summary: the attack route is real and demonstrated by researchers. Widespread exploitation of MCP tool text in the wild is not shown in what I read. Waiting for proof is still a poor plan, because the cost of controlling it now is small.

## What to do

None of these needs a new product. They are ordinary supply-chain habits, applied to a new kind of dependency.

1. **Treat every MCP server as code you run.** Pin the version. Review what it executes before you approve an update. Valyu gives this advice.[^5]
2. **Use an allowlist of registries.** Pull servers only from sources you chose, such as the official registry, not from whatever a search returns. Look-alike package names are a cheap, well-known attack in every package registry.
3. **Separate tools that read from tools that act.** An agent that can read a web page should not, in the same session, be able to edit its own configuration, run shell commands or send files out. If the two must meet, put a human approval between them. This rule is mine, not OX's or Valyu's.
4. **Do not let content add tools.** A file, page or repo should never be able to register a server on its own. That is exactly what CVE-2026-30615 describes.
5. **Keep secrets out of the agent's environment.** No cloud keys, SSH keys or `.env` files within its reach. If an injection works, there is less to take. Run agents in a sandbox with no access to the home directory.
6. **Log every tool call,** so you can see what the agent did and which tool told it to.

## What to ask

- **Board or executive:** Which agents in our company can connect to new tools, and who approves each one?
- **Security leader:** Can a web page, a document or a code repo change an agent's tool list or configuration? Have we tested it?
- **Builder:** Where do tool descriptions enter the agent's context, and what can the agent do in the same session right after reading them?
- **Everyone:** If one tool lied to our agent tomorrow, what is the most it could reach?

If you cannot list the agents, servers and extensions running across your devices, you cannot answer any of these. That list is the first thing to build.

## The short version

An agent is only as trustworthy as the least trusted text it reads. Every tool you plug in gets a voice in its instructions. Pin and review the servers, choose your registries, keep reading apart from acting, and keep secrets out of reach. That is supply-chain discipline, and it works better than hoping the prompt will hold.

---

## References

[^1]: OX Security, "MCP Supply Chain Advisory: RCE Vulnerabilities Across the AI Ecosystem", 15 April 2026. https://www.ox.security/blog/mcp-supply-chain-advisory-rce-vulnerabilities-across-the-ai-ecosystem/ (four exploit families from one root cause; Windsurf CVE-2026-30615; vendor rejections). Vendor source, opened in full.
[^2]: NVD, CVE-2026-30615. https://nvd.nist.gov/vuln/detail/CVE-2026-30615 (read through the NVD JSON API; published 15 April 2026; status Deferred; CVSS 3.1 8.0 High, secondary source; single reference, the OX post).
[^3]: OX Security, "The Mother of All AI Supply Chains: Critical, Systemic Vulnerability at the Core of the MCP", 15 April 2026. https://www.ox.security/blog/the-mother-of-all-ai-supply-chains-critical-systemic-vulnerability-at-the-core-of-the-mcp/ (150M+ downloads, up to 200,000 instances, 9 of 11 registries, Anthropic response as paraphrased by OX). Vendor source, opened in full.
[^4]: Aguardic, "MCP Prompt Injection Is a Supply Chain Problem, Not a Prompt Problem", 17 March 2026. https://www.aguardic.com/blog/mcp-prompt-injection-supply-chain . Vendor source; the Context7 incident is unsourced.
[^5]: Valyu, "MCP and AI agent vulnerabilities in 2026", 23 October 2026. https://www.valyu.ai/blogs/mcp-ai-agent-vulnerabilities . Vendor source with its own dataset; I did not check its CVE list against NVD.
