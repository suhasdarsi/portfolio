---
description: "The EU can request records and evaluate general-purpose AI models. Here is what buyers can ask for and what the AI Act requires providers to share."
line: "What buyers can ask for, and what providers have to share."
topics: ["AI Security"]
stage: "seedling"
short: "EU questions for AI vendors"
draft: false
pubDate: 2026-12-14
---

Since 2 August 2026, the European Commission can formally request records from the company behind a general-purpose AI model. The AI Office can evaluate the model in defined circumstances, and the Commission can request corrective measures. The powers apply to model providers. The questions are worth asking of any vendor your business depends on.[^1][^2]

Most boards will read this as someone else's legal exposure. I read it as a procurement checklist. Start with the model you actually use. Find out who provides it, what evidence they can share, and how much notice you get if the service has to change.

## What applies now

The AI Act's duties for providers of general-purpose AI models generally began to apply on 2 August 2025. The following enforcement powers began to apply on 2 August 2026.[^1][^2]

- **Ask for documents (Article 91).** The Commission can request documentation drawn up under Articles 53 and 55 or other information necessary to assess compliance. The request must state its legal basis, purpose, what information is required and when it is due.[^1]
- **Evaluate the model (Article 92).** After consulting the European AI Board, the AI Office can evaluate a model if the information gathered under Article 91 is insufficient to assess compliance, or to investigate systemic risk at EU level in a model with systemic risk. The Commission can appoint independent experts and request access to the model for the evaluation.[^1]
- **Request measures (Article 93).** Where necessary and appropriate, the Commission can request steps to comply with Articles 53 and 54, or ask a provider to restrict availability, withdraw or recall the model. It can request mitigation under Article 93(1)(b) if an Article 92 evaluation gives rise to serious, substantiated concern about systemic risk at EU level.[^1]
- **Fine (Article 101).** The Commission can fine a model provider up to the higher of €15 million or 3% of its total worldwide turnover in the preceding financial year. It must find an intentional or negligent infringement.[^1]

Grounds for a fine include failing to comply with an Article 91 request, supplying incorrect, incomplete or misleading information, failing to carry out a measure requested under Article 93, or failing to provide access for an Article 92 evaluation. Before deciding, the Commission must share its preliminary findings and give the provider a chance to be heard.[^1]

## What the provider already has to hold

Article 53(1) sets out two documentation duties. Point (a) covers technical documentation for authorities, including how the model was trained, tested and evaluated. Point (b) covers separate documentation for providers who intend to integrate the model into an AI system. That documentation helps them understand the model's capabilities and limits and meet their own duties. The Act preserves protections for intellectual property, confidential business information and trade secrets.[^1][^2]

Article 53(2) exempts qualifying free and open-source models without systemic risk from both documentation duties. To qualify, the licence must allow access, use, modification and distribution, and the weights, architecture information and usage information must be public. The provider still needs a copyright compliance policy under Article 53(1)(c) and must publish a sufficiently detailed summary of training content under Article 53(1)(d). A model with systemic risk cannot use the documentation exception.[^1][^2]

Providers of models with systemic risk also have duties under Article 55. They must evaluate the model, including adversarial testing, assess and mitigate systemic risks, report serious incidents and possible corrective measures to the AI Office and, as appropriate, national authorities, and protect the model and its infrastructure. The Act presumes high-impact capabilities above 10^25 FLOP of training compute. The Commission can also designate a model based on its capabilities or impact.[^1][^2]

If you buy a finished service, ask which documentation your vendor can share. Article 53(1)(b) is for providers integrating the model into AI systems, subject to the exception above. Evaluation reports, incident details and notice of regulator contact are things most buyers have to ask for or negotiate.[^1][^2]

![The Commission’s enforcement powers alongside examples of what buyers can request voluntarily, including available documentation, evaluation summaries and notice of changes.](illustrations/eu-same-questions.svg)

## What is deferred

The Digital Omnibus on AI moved the deadlines for the main requirements for high-risk AI systems. For systems classified under Annex III, including certain uses in employment and education, those provisions apply from 2 December 2027. For systems classified under Annex I, including certain product safety components, they apply from 2 August 2028. The general-purpose model enforcement dates above stayed in place. Providers of models placed on the EU market before 2 August 2025 have until 2 August 2027 to comply under Article 111(3).[^1][^2][^3]

## Why this matters to you

Article 101 fines land on the model provider. Your exposure depends on what your business does with the model and how much your service depends on it.

If the Commission requests a restriction or a fix, you may feel it as a change in a service you rely on. That is the shared-hub problem in [[Your AI Vendor Is Your Biggest Hub]], seen from the regulator's side. If several of your suppliers use the same model, one provider's decision can reach all of them.

[[Questions Boards Should Ask About AI Agent Security]] covers the agents you run yourself. This note covers the models underneath them.

## What to ask your AI vendor

Put these in a letter or a contract review. Ask for written answers.

1. **Which model are we on, and who is its provider?** Ask when it was first placed on the EU market and who holds any applicable Article 53 and 55 records.
2. **Is the model classified as having systemic risk, and did the provider notify the Commission where required?** Ask for the basis for its answer. A provider can make a case to the Commission against classification even if its model crosses the compute threshold.[^1][^2]
3. **Which documentation applies, and what can we see?** Integrators can ask for Article 53(1)(b) documentation where required. If the provider relies on Article 53(2), ask why the model qualifies, how it handles EU copyright compliance, and where it publishes the training-content summary. Buyers can raise the same questions in procurement.
4. **What evaluations and adversarial tests were run, and when?** Ask for a dated summary and what changed as a result.
5. **How does the provider handle serious incidents?** For a systemic-risk model, ask how it meets the Article 55 reporting duty and what it can share with customers.[^1]
6. **If the Commission requests a fix, restriction or recall, what happens to our service?** Ask about a fallback and put the notice period in the contract.
7. **Has the provider received a formal information request about this model?** Ask what it can disclose and whether it expects any impact on your service.
8. **Has the provider signed the GPAI Code of Practice?** The Code is voluntary. Ask how it demonstrates compliance if it uses another route. The Commission must consider relevant Code commitments when setting a fine.[^1][^2]

| Question | Good answer | Worry if… |
| --- | --- | --- |
| 1. Model and provider | Names the model, provider, EU market date and who holds the applicable records | They cannot say which model runs underneath |
| 2. Systemic risk | Gives a clear classification, the reason, and whether a required notice was made | Gives a yes or no with no explanation |
| 3. Documentation and open source | Shares applicable downstream documentation with eligible integrators or explains the exception. Describes its copyright policy and links the public training-content summary where those duties apply | Treats open source as a blanket exemption or treats every buyer as an eligible integrator |
| 4. Evaluations and adversarial tests | Gives a dated summary and explains what changed | Offers marketing claims alone |
| 5. Serious incidents | Explains reporting criteria where applicable and what customers can expect to hear | Cannot explain how a serious incident is recognized or escalated |
| 6. Requested fix, restriction or recall | Gives a notice period and a fallback | Has no plan for keeping the service running |
| 7. Formal information request | Explains what can be shared and whether your service could be affected | Cannot explain who would assess customer impact |
| 8. Code of Practice | Explains how the provider demonstrates compliance | Gives no evidence for the route it uses |

## The short version

Ask which model you depend on, which duties apply to its provider, and what changes for you if the service is restricted. A qualifying open-source model without systemic risk can be exempt from both documentation duties. Its provider still needs a copyright compliance policy and a public training-content summary when those duties apply.[^1][^2]

Use the regulator's questions in your next vendor review. Put the answers you need, especially notice and a fallback, in the contract.

---

## References

[^1]: Regulation (EU) 2024/1689 (AI Act), [consolidated text of 27 July 2026](https://eur-lex.europa.eu/eli/reg/2024/1689/eng). Articles 51–56, 91–93, 101, 111 and 113, and Annexes XI and XII. Official text.
[^2]: European Commission, [Guidelines on obligations for General-Purpose AI providers](https://digital-strategy.ec.europa.eu/en/faqs/guidelines-obligations-general-purpose-ai-providers), FAQ. Commission guidance on the documentation exception, copyright and training-content duties, systemic risk, the Code of Practice and the enforcement timetable.
[^3]: Regulation (EU) 2026/1744, [Digital Omnibus on AI](https://eur-lex.europa.eu/legal-content/EN/ALL/?uri=CELEX%3A32026R1744). Official amending regulation.
