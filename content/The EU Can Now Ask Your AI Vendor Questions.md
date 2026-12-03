---
description: "Since 2 August 2026 the European Commission can demand documents and run evaluations on AI model providers. Ask your own vendor for the same answers."
topics: ["AI Security"]
stage: "seedling"
short: "EU questions for AI vendors"
draft: true
---

Since 2 August 2026 the European Commission can do something it could not do before. It can send the company behind a general-purpose AI model a formal request for documents, test the model itself, and order changes. If it ignores the request or answers badly, it can face a fine of up to 3% of worldwide turnover or €15 million, whichever is higher. That needs a finding that the provider acted intentionally or negligently, and the Commission must first share preliminary findings and let the provider be heard.[^1][^2][^3]

Most boards will read that as someone else's problem. It is the model provider's legal exposure, not yours. I read it the other way. The Commission has just written down what a serious buyer should have been asking all along. If a regulator can demand these answers, you can ask for them first.

## What applies now

The AI Act's duties for providers of general-purpose AI models have applied since 2 August 2025. What changed this August is enforcement. The Commission's AI Office now holds the powers. Its AI Act page says it "can request technical documentation, evaluate models, require corrective measures and issue fines for non-compliance."[^1] Each of those maps to an article in the Act, though the Act's own word for the third is "request":

- **Ask for documents (Article 91).** The Commission can request the documentation providers must keep under Articles 53 and 55, plus any extra information it needs to check compliance.[^3]
- **Test the model (Article 92).** It can run evaluations, with independent experts if it chooses. It can do this when the documents are not enough, or to investigate systemic risk.[^3]
- **Request measures (Article 93).** It can ask a provider to take measures to meet its duties, or to restrict, withdraw or recall the model. Mitigation measures apply only after an Article 92 evaluation has raised "serious and substantiated concern" of a systemic risk. Ignoring a requested measure is a ground for a fine under Article 101(c).[^3]
- **Fine (Article 101).** Up to 3% of worldwide turnover in the previous year or €15 million, whichever is higher. The grounds include failing to answer a request, giving "incorrect, incomplete or misleading information", ignoring a measure, or refusing access for an evaluation.[^3]

The Commission said this date was coming. Its guidelines FAQ says that during the first year it would work closely with providers who follow the Code of Practice, and that "from 2 August 2026 onwards, the Commission will enforce full compliance with all obligations for providers of general-purpose AI models, including through fines."[^2]

## What the provider already has to hold

Two sets of duties matter to you. Every general-purpose model provider must keep technical documentation for the AI Office. It covers the model's architecture, training process, training, testing and validation data, compute and energy use. They must also write separate documentation for the companies that build on the model, so those companies understand its capabilities and limits.[^2]

Providers of models with systemic risk carry more. The Act presumes systemic risk above 10^25 FLOP of training compute, and the Commission can designate models below that. Those providers must run model evaluations including adversarial testing, assess and mitigate systemic risks, report serious incidents and possible corrective measures to the AI Office, and keep adequate cybersecurity protections.[^2]

So the evidence already exists, at least on paper. A regulator can ask for it. Your vendor holds it. You can ask too.

![What the Commission can demand from a model provider, matched with what a customer can ask for: documents and their documentation, an evaluation and the test results, ordered fixes and notice of fixes.](illustrations/eu-same-questions.svg)

## What has been asked so far

I could not find a primary source for any request actually being sent. The Commission's pages describe the powers, not their use.

Two secondary reports say it has begun, and they disagree on timing. An IR Global article carries the headline "EU AI Act enforcement has started: Commission sends first information requests to AI companies" and is said to put it in late November. It is behind a bot check and I could not open it, so I cannot confirm what it says.[^4] Servola, a newsletter that describes itself as AI-assisted and edited by humans, says the first Article 91 requests went to more than 30 providers on 1 September 2026, covering safety and security practices and copyright. It cites no Commission source, and it adds that the Commission has not published a list of recipients.[^5]

Neither is the Commission, and the dates differ. Treat "requests have been sent" as reported, not confirmed. The powers themselves are not in doubt.

## What is deferred

The "AI Omnibus" is the simplification law, in force since 27 July 2026. It moved other deadlines. It did not move these powers.[^1][^6]

- **Deferred:** rules for high-risk systems in areas such as biometrics, critical infrastructure, education and employment now apply from 2 December 2027. Rules for high-risk AI built into products such as lifts or toys apply from 2 August 2028.[^1][^6]
- **Also changed:** a new ban on AI systems that generate non-consensual sexual content or child sexual abuse material applies from 2 December 2026. The Omnibus strengthens the AI Office's powers and centralises oversight of AI systems built on general-purpose models.[^1][^6]
- **Not deferred:** the model-provider duties and the Commission's powers over them.
- **One real softener:** models placed on the EU market before 2 August 2025 have until 2 August 2027 to comply. For those older models, near-term enforcement risk is lower.[^2]

The Commission's page also says the AI Act's transparency rules (chatbot disclosure, labelling of AI-generated content) come into effect in August 2026. Those reach deployers directly.[^1] I have not checked whether the Omnibus changed them, or the national penalty rules. Read the final text if either matters to you.

## Why this matters to you

You are probably not the provider. Most companies are "deployers" or build products on someone else's model. The fines in Article 101 land on the model provider. Whether you carry duties of your own depends on how you use AI. The high-risk rules have been pushed back, but other rules may already apply to you, so check with counsel.

But your risk does not follow the fine. If the Commission finds a gap in your vendor's evaluations, or orders a fix or a restriction, you feel it as a change in a service your business depends on. That is the shared-hub problem in [[Your AI Vendor Is Your Biggest Hub]], seen from the regulator's side. As that note shows, a large share of companies sit on the same few models. Whatever the Commission asks of those providers reaches all of their customers at once.

It is also a security point. The evaluation and incident-reporting duties for systemic-risk models are the same questions your security team would ask. [[Questions Boards Should Ask About AI Agent Security]] covers the agents you run yourself. This note covers the models underneath them.

## What to ask your AI vendor

Put these in a letter or a contract review. Not every question applies to every vendor. Ask for written answers.

1. **Which model are we on, and who is its provider?** If your vendor is built on someone else's model, who holds the Article 53 and 55 documentation?
2. **Is the model classed as systemic risk, and did the provider notify the Commission?** Providers can argue that a model above the 10^25 FLOP presumption is not systemic. Ask for the reason.
3. **Can we see the downstream documentation?** The Act requires it for companies that build on a model. If you cannot get it, ask why.
4. **What evaluations and adversarial tests were run, and when did they last change?** Ask for a summary, not the full report.
5. **What serious incidents have been reported to the AI Office?** This duty applies to systemic-risk providers only. If none, how do they decide what counts?
6. **If the Commission orders a fix, restriction or recall, what happens to our service, and how fast do we hear?** Put the notice period in the contract.
7. **Has the vendor received a request for information from the AI Office?** They may not be able to tell you. It is still worth asking, and the reply is informative.
8. **Are you a signatory of the GPAI Code of Practice?** The Code is voluntary. The Commission must take commitments made under a code into account when it sets a fine.[^3] The first-year good-faith period for signatories ended on 2 August 2026.[^2]

| Question | Good answer | Worry if… |
| --- | --- | --- |
| 1. Model and provider | Names the model, its provider, and who holds the documentation | They cannot say which model runs underneath |
| 2. Systemic risk | A clear yes or no, the reason, and whether the Commission was notified | "No" with no reason given |
| 3. Downstream documentation | Shared under contract | Refused or "not available" |
| 4. Evaluations and adversarial tests | A summary with dates and what changed | Only marketing claims |
| 5. Serious incidents | A stated rule for what counts, and a count (systemic-risk providers) | No definition, or "none" with no explanation |
| 6. Ordered fix, restriction or recall | A notice period in the contract and a fallback | No notice and no plan |
| 7. Request from the AI Office | A direct answer, or a clear reason they cannot say | Evasion or silence |
| 8. Code of Practice | Signed, with a named contact for questions | Not signed and no alternative means of compliance described |

## The short version

The Commission's powers over model providers are live. High-risk deadlines for AI systems have moved. Those are separate clocks, and the Omnibus only moved one.

For a board, the useful step is small. Ask your largest AI vendor for the answers a regulator can already demand. If they have them ready, you have lost nothing. If they do not, you have found the gap before the Commission does.

*I am not a lawyer and this is not legal advice. Check your own obligations with counsel.*

---

## References

[^1]: European Commission, "AI Act", Shaping Europe's Digital Future. https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai (governance and enforcement from 2 August 2026; the AI Office "can request technical documentation, evaluate models, require corrective measures and issue fines"; AI Omnibus timeline and changes). Primary source, read directly.
[^2]: European Commission, "Guidelines for providers of general-purpose AI models: Q&A". https://digital-strategy.ec.europa.eu/en/faqs/guidelines-obligations-general-purpose-ai-providers (obligations from 2 August 2025; enforcement including fines from 2 August 2026; 10^25 FLOP presumption; models placed before 2 August 2025 comply by 2 August 2027; documentation and systemic-risk duties). Primary source, read directly. The FAQ was written in 2025.
[^3]: Regulation (EU) 2024/1689 (AI Act), Articles 91, 92, 93, 101 and 113, as shown with the Omnibus amendments in the AI Act Explorer. https://artificialintelligenceact.eu/article/101/ (also /article/91/, /92/, /93/, /113/). Official text reproduced by a third-party site, not EUR-Lex. Article 113(b) excludes Article 101 from the 2 August 2025 start, so it applies from 2 August 2026.
[^4]: IR Global, "EU AI Act enforcement has started: Commission sends first information requests to AI companies". https://irglobal.com/article/eu-ai-act-enforcement-has-started-commission-sends-first-information-requests-to-ai-companies/ . Secondary. Blocked by a bot check, so not read; the late-November timing is unverified.
[^5]: Leon Soliman, Servola, "EU AI Office Sends First RFIs to 30+ AI Providers", dated 5 September 2026. https://servola.de/journal/eu-ai-office-first-rfis-gpai-providers/ . Secondary; the page carries a byline and says "AI-assisted, edited by humans". It cites no Commission document. It reports 1 September 2026 and names reported recipients that the Commission has not confirmed.
[^6]: The AI Omnibus is described on [1]: proposed 19 November 2025, political agreement 7 May 2026, in force 27 July 2026. I read the amended Article 113 for the dates but not the full Omnibus Regulation.
