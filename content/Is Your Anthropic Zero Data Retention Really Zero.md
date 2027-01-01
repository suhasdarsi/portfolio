---
title: 'Is your Anthropic "zero data retention" really zero?'
slug: "is-your-anthropic-zero-data-retention-really-zero"
description: "Zero data retention does not always mean nothing is kept. It depends on the model, the feature and the agreement. Here are Anthropic's own lines."
line: "It depends on the model, the feature and the agreement."
topics: ["AI Security"]
stage: "seedling"
short: "Zero retention?"
series: "Networks and hubs"
draft: false
pubDate: 2027-01-01
---

**Not necessarily.** It depends on which model you use, which features you call and which agreement you have. Below are the exact lines from Anthropic's pages, highlighted, so you can check each one yourself.

Every page was checked on 1 January 2027. These terms change: Opus 5.6 joined the list below on 21 December 2026.

## 1. The best models keep a copy for 30 days by default

Opus 5.6 and the Fable models are on a special list. Anthropic calls them Covered Models.

> ==Covered Models require 30-day data retention unless your organization qualifies to use them with zero data retention.==

The older zero-retention deal is now called Legacy ZDR. It does not unlock Fable by itself:

> ==The listed Claude Fable and Claude Mythos models are not available unless expressly authorized by Anthropic.==

Opus 5.6 needs an eligibility check:

> ==Not every organization with a Legacy ZDR arrangement is eligible to use Claude Opus 5.6 under it.==

This does not happen silently on the Claude API. If your settings don't meet the rule, the request is refused. The thing to look for is the fix: someone turns on 30-day retention for a workspace to make the error go away. That setting then covers every model in the workspace, not only the new one. [[You Rated the Answer. You Sent the Conversation]] walks through how that can catch the next person who uses it.

Opus 5.5 and earlier are not on the list. If you reach Claude through Amazon Bedrock or Google Cloud, ask there too, because the setup differs.

Sources: Anthropic, [API and data retention](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention) and [Covered Models](https://support.claude.com/en/articles/15425695-covered-models). Read 1 January 2027.

## 2. Even with zero retention, some things are kept

Anthropic describes zero retention as an arrangement where it does not store your inputs or outputs, with an exception:

> …==except where needed to comply with law or combat misuse or harm.== ==Under these arrangements, Anthropic still retains User Safety classifier results in order to enforce our Usage Policy.==

So your text can still be kept for legal or misuse reasons, and the results from the safety software are kept. That page does not say for how long. Another one puts a limit on flagged text:

> ==As a result, if a chat or session is flagged, Anthropic may retain inputs and outputs for up to 2 years.==

Sources: Anthropic Privacy Center, [zero data retention](https://privacy.claude.com/en/articles/8956058-i-have-a-zero-data-retention-agreement-with-anthropic-what-products-does-it-apply-to), and [API and data retention](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention#retention-regardless-of-arrangement). Read 1 January 2027.

## 3. Some features step outside the deal

Zero retention covers a list of features, not everything you can call. Batch jobs are kept for 29 days. Code execution data is kept for up to 30 days. Uploaded files stay until they are deleted or expire. The MCP connector follows the standard retention policy. The newest versions of web search and web fetch are outside by default too, because they run code to filter results, unless a developer turns that off. In most cases nothing stops a developer from using them:

> ==Using them is a choice to step outside your Legacy ZDR arrangement for that specific data.==

The Claude Console and the Claude Team and Enterprise apps are outside it too. Claude Code on Enterprise is the exception, with its own zero-retention offer that Anthropic has to switch on.

Source: Anthropic, [API and data retention](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention#feature-eligibility), the feature table and FAQ. Read 1 January 2027.

## 4. The newer option: a box you own but cannot open

It is called Enterprise Frontier Safeguards. It is a way to use models such as Fable and Opus 5.6 with zero retention. It is in beta, for eligible organizations. Anthropic says it does not retain your prompts and responses under it.

A sealed copy sits in your own storage instead. It holds prompts, responses and the model's reasoning. You cannot read it, while Anthropic's automated checks can.

> ==Your team can’t read it, even in storage you own. It’s for automated safety monitoring.==

If a check finds something, your own team reviews the case, not Anthropic's. For that, Anthropic can also write a separate readable copy to your storage, so decide who may open it. The sealed copy stays for up to 28 days according to the storage page. The Covered Models page says 30.

This changes who holds the data. It is still a copy, and it still has a clock. It also does not cover what features such as file uploads and code execution store, so those gaps in section 3 remain.

Sources: Anthropic, [customer-owned storage](https://platform.claude.com/docs/en/manage-claude/enterprise-frontier-safeguards/customer-owned-storage), [overview](https://platform.claude.com/docs/en/manage-claude/enterprise-frontier-safeguards/overview) and [Covered Models](https://support.claude.com/en/articles/15425695-covered-models). Read 1 January 2027.

## 5. The app on your laptop is a separate matter

Two things came out in December 2026. Both are about Anthropic's apps and websites. API requests and responses were not part of either.

**Chat titles and some page addresses went to another company.** Anthropic says it unintentionally sent chat, project and artifact titles to Sift, a vendor it uses to detect fraud. This included Claude on the web and Claude Desktop, on all plans, from June 2024 to December 2026. Full conversations were not shared, but of the titles it says:

> In most cases these are short summaries automatically generated by Claude, but ==they can also quote prompts word-for-word==, and be edited by users directly.

Page addresses were sent too. If someone opened Claude from a link with a pre-filled prompt, the address may have included that prompt. This can reach API customers too, through the Claude Console, where Anthropic says addresses may have included:

> ==search text, usage filters, or the start of a prompt from a shared Playground link.==

In limited cases, Sift may also have collected a phone's location, if the user had given the Claude mobile app location access.

Anthropic says it is fixing this and that Sift is working with it to delete the data.

**A hidden device check ran in Claude Desktop.** Anthropic says it was a fraud test, ran from 15 to 27 December, and reached fewer than 10% of Free, Pro, Max and Ultra accounts using the app. It did not run on Team, Enterprise or API accounts, and did not read chats or documents. But:

> ==You may have been included if you used a personal plan, even on a work device.==

Anthropic says the test is off and the code is gone from version 20.3155.2 on the default channel. It also says the code "was broader than the test required". That is the company's own account. Two users have sued over the check, and no court has ruled.

Sources: Anthropic, [chat titles and location data](https://support.claude.com/en/articles/19350237-chat-titles-and-location-data-erroneously-shared-with-our-fraud-prevention-provider) and [the fraud prevention test](https://support.claude.com/en/articles/19289096-removing-a-fraud-prevention-test-from-claude). The lawsuit: [The Next Web](https://thenextweb.com/news/claude-desktop-hidden-device-check-umber-finch-anthropic), updated 31 December 2026. Read 1 January 2027.

## In fairness: business content is not used for training

This is in the commercial terms.

> ==Anthropic may not train models on Customer Content from Services.==

One exception is feedback your team chooses to send, the subject of [[You Rated the Answer. You Sent the Conversation]]. Otherwise, the concern for business customers is what is kept and who can check it, not training.

Sources: Anthropic, [Commercial Terms, section B](https://www.anthropic.com/legal/commercial-terms), and Privacy Center, [model training](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training). Read 1 January 2027.

## But watch for personal accounts

The privacy policy (effective 10 December 2026) is for individuals. It does not apply to content Anthropic processes for business customers. It says:

> ==We may use your Inputs and Outputs to train and improve Anthropic AI models, unless you opt out through your account settings.== ==Even if you opt-out, we will use Inputs and Outputs for model improvement when: (i) your conversations or account are flagged for safety review==…

If anyone on your team pastes work into a personal Claude account, the second line applies to them: flagged chats can be used to improve models even after opting out. Your company's zero-retention deal does not follow them there: it leaves out the Free, Pro, Max and Ultra plans.

Sources: [Anthropic Privacy Policy](https://www.anthropic.com/legal/privacy) and [API and data retention](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention#what-zdr-does-not-cover). Read 1 January 2027.

## Ask your team, and get it in writing

1. Which agreement do we have: Legacy ZDR, Enterprise Frontier Safeguards, or neither?
2. Is anyone using Opus 5.6 or Fable, and on what retention setting?
3. Has anyone turned on 30-day retention for a workspace, and who else uses that workspace?
4. Do we use batch jobs, file uploads, code execution, web search or the MCP connector with sensitive data?
5. Is anyone using a personal account, the desktop app or the Claude Console for work?

If a router or reseller sits between you and Anthropic, start with [[Your Prompt Has More Hops Than Your Contract]].

Zero is a setting with conditions. Know yours. Your own contract may add terms, and it decides what applies to you. This is based on public pages and is not legal advice.
