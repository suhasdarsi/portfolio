---
slug: "your-chat-title-is-part-of-the-chat"
description: "Anthropic sent Claude chat titles to a fraud-detection vendor by mistake. Who is affected, who is not, and how to find the same leak in your own AI tools."
line: "How Claude's titles reached a fraud vendor, and how to test for it."
topics: ["AI Security"]
stage: seedling
short: "Titles are content"
series: "Networks and hubs"
draft: false
pubDate: 2027-01-01
---

You ask an AI something private. It answers, and names the chat for you. That name looks like a label on a folder. It can also be your question, word for word.

Anthropic now says it unintentionally sent the titles of Claude chats, projects and artifacts to Sift, a company it uses to detect fake accounts and fraud. On the web and in Claude Desktop this went on from June 2024 to December 2026, on all plans. Full conversations were not shared, it says. Of the titles, it says: "they can also quote prompts word-for-word."[^1]

So "we didn't share your conversation" can be true while a piece of the conversation leaves anyway. **Treat anything made from a prompt as if it were the prompt:** the title, the page address, the search box.

## Are you affected?

This is Anthropic's own account, as its notice stood on 1 January 2027.[^1]

| What went to Sift | Where | When |
| --- | --- | --- |
| Chat, project and artifact titles | Claude on the web and Claude Desktop, all plans | June 2024 to December 2026 |
| | Claude Code on the web | January to May 2026 |
| | Claude Code in Claude Desktop | January to December 2026 |
| | Claude Duet on the web and in Claude Desktop | September to December 2026 |
| Page addresses | No full list of pages given | No dates given |
| Phone location, "in limited cases" | Claude mobile app, if it had location access | App versions released September 2025 to July 2026 |

Page addresses matter most when they contain something you typed. Anthropic names two such cases. If you opened Claude from a link with a pre-filled prompt, the address may have included that prompt. In the Claude Console, where developers manage their API use, it may have included search text, usage filters or the start of a prompt from a shared Playground link. Don't read those as the only addresses sent: a request published by the researcher David Bellamy, described below, carried the address of an ordinary chat.[^4]

**Titles were not shared** from the Claude API, Amazon Bedrock, Google Vertex AI, Microsoft Foundry, Claude Code in the terminal, Claude Desktop in third-party mode, or Claude for Government. API requests and responses were not shared either.

The notice doesn't mention zero data retention. Anthropic's documentation already leaves Enterprise chat on claude.ai outside that arrangement.[^2] Whether titles from Claude Code in the desktop app were sent for customers who have it is not stated, so ask. [[Is Your Anthropic Zero Data Retention Really Zero]] covers what the arrangement includes.

## How a title gets out

The public evidence came from a user. On 31 December 2026, Bellamy, an AI researcher, posted that his Mac's Claude Desktop cache held requests to Sift with his chat titles in them.[^3] He then published two of the cached files.[^4] Anthropic's notice says only that it "recently discovered" the problem, not how.

One of those files, from 11 September, is a single request. It carries the title of a chat about a personal health question, the chat's address, account identifiers and dozens of details about the computer and browser. It does not carry the messages.[^4]

The title sits in the field for the page's title. A developer, Priyesh, examined the app separately and explains why: Claude uses the chat's name as the name of the page, and Sift's script reads the name and address of each page it reports.[^5]

![A prompt goes two ways. The chat text was not shared with Sift. The chat title, which can quote the prompt, became the page title, and Sift's script sent that to Sift.](illustrations/title-route.svg)

On most websites a page title says "Pricing" or "Contact us". In an AI app, it can say what you asked. The same script, doing the same job, now carries something private.

Sift's documentation shows the address has the same problem. It offers a setting to blank out parts of an address "when a parameter contains text typed by your users."[^6] Someone has to know to use it.

## Why it was hard to see

Sift was not a secret. Anthropic's public list of subprocessors, the companies that handle data for it, names Sift for "Fraud and abuse detection" on all products except Claude for Government.[^7] The list tells you who and why. It doesn't tell you which fields.

The traffic was harder to recognise. The requests went to `s-cdn.anthropic.com`, which looks like Anthropic. A DNS lookup on 1 January 2027 still showed that name pointing to `b-0.hexagon-cdn.com`, and the certificate saved in Bellamy's file was issued to Sift Science, Inc.[^4] Bellamy calls this cloaking. Nothing in the sources shows why it was set up that way, and Anthropic's notice doesn't address it. The effect is plain, though: someone scanning a network log for outside companies could read straight past it.

## What is still unknown

- **How many people or titles were involved.** The notice gives no number.
- **Exactly when it stopped.** Priyesh found no titles in six recent requests, cached between 25 and 31 December, and saw code in the live site that blocks them.[^8] Tom's Hardware, drawing on that work, says the change came in December 2026 or earlier.[^3]
- **Whether it has stopped for everyone.** Priyesh's own report page still says opening a saved chat sends its title, though the capture it shows includes no saved chat.[^5] Anthropic says "we're fixing the issue for all users."
- **What Sift did with the titles.** Anthropic says Sift has assured it that titles are not used to train its models, and is working with it to delete the data. That is Sift's assurance, passed on by Anthropic. No public statement from Sift turned up in the research for this note.
- **Whether anyone was harmed.** None of the sources cited here shows a title being misused.

Anthropic's head of engineering, Rahul Patil, has apologised and said the company was "too slow" to communicate. He says it is auditing all its vendor relationships and its own data collection, and will report what it finds.[^9]

## What to do now

If you use Claude:

1. **Get the fix.** Refresh open Claude tabs and restart Claude Desktop. On a phone, update to version 1.260709 or later.[^1] If you manage other people's devices, ask them to do the same.
2. **Read down your list of chat titles.** That is quicker than rereading the chats. Look for names, deals, health details and passwords or keys.
3. **Replace any password or key you find in a title.** There is no evidence that one was misused, but changing it is cheap.

Renaming a chat now won't change what was already sent.

## Test your other AI tools

This check should work on most AI tools that run in a browser.

1. Make up a word that exists nowhere else, such as `zebrafinch7731`.
2. Open the browser's developer tools, go to the Network tab and keep the log running.
3. Start a chat with the word in your first message. Rename the chat to include it, then open the chat again. Search for it too.
4. Export the log as a HAR file, which most browsers offer there, and search that file for the word. It can contain your login, so delete it afterwards.

Some hits are expected, because the tool has to receive your prompt. Look at every other address that got it. **Search for your word, not for a vendor's name.** A name can be disguised by an address like the one above. Your word can't, unless the data is encoded or encrypted before it is sent.

A clean result is not proof. This test can't see what the vendor's servers pass on later. For that, you have to ask:

- **Which companies receive data straight from our users' browsers, apps and phones, and which exact fields?** Ask for a sample request, not a category such as "usage data".
- **Do you treat titles, file names, search text and page addresses as customer content?** Check that the contract's rules on sharing, retention and deletion cover them.
- **Which addresses under your own domain lead to another company?**
- **Who checks what those scripts collect when the product changes?**
- **If something was sent by mistake, how will you confirm it was deleted, and will you tell us which of our users were affected?**

If you build AI products, run the same test on your own. Keep the page title generic, or keep outside scripts off pages where people type.

I wrote in [[Your Prompt Has More Hops Than Your Contract]] about the companies a prompt passes through on its way to an answer. This is a side door: Sift had no part in answering. And as in [[You Rated the Answer. You Sent the Conversation]], what left was more than the screen suggested.

Vendors will tell you whether they share your conversations. Ask what they share about them.

*Claude, the AI made by Anthropic, helped research and write this note. Anthropic is the company it is about, so the sources are below for you to check.*

---

## References

[^1]: Anthropic, [Chat titles and location data erroneously shared with our fraud prevention provider](https://support.claude.com/en/articles/19350237-chat-titles-and-location-data-erroneously-shared-with-our-fraud-prevention-provider), read 1 January 2027. The company's own account. It says it is still investigating and will update the page.
[^2]: Anthropic, [Zero data retention for Claude Code](https://code.claude.com/docs/en/zero-data-retention), "What ZDR does not cover", read 1 January 2027.
[^3]: David Bellamy, [post on X](https://x.com/DavidRBellamy/status/2138458339247833340), 31 December 2026 (UTC), read 1 January 2027. [Tom's Hardware](https://www.tomshardware.com/tech-industry/cyber-security/claude-desktop-sent-plaintext-chat-titles-to-third-party-tracker-sift-through-a-cloaked-subdomain-telemetry-included-hardware-details-timestamps-and-chat-urls-with-zero-exemptions-for-enterprise-customers) covered it later that day, and said then that Anthropic had not commented on the disguised address.
[^4]: David Bellamy, [cache files and notes on GitHub](https://github.com/DavidBellamy/claude-sift-beacon-evidence), 31 December 2026, read 1 January 2027. The files match their published checksums, and the request and certificate in them read as described here. That confirms what the files say, not how they were collected.
[^5]: Priyesh, [Claude Desktop and Sift Science beacon: technical verification](https://claudesiftaudit.pages.dev/), read 1 January 2027. One developer's analysis, not confirmed by Anthropic.
[^6]: Sift, [developer documentation, JavaScript snippet](https://developers.sift.com/docs/curl/javascript-api), read 1 January 2027. This describes the setting as it is documented now. Whether it existed earlier is not known. Priyesh's post on X, also cited here, says Claude's live site now redacts 41 address parameters, but not whether it uses this setting.
[^7]: Anthropic, [Subprocessor list](https://trust.anthropic.com/subprocessors), read 1 January 2027.
[^8]: Priyesh, [post on X](https://x.com/vkpriyesh/status/2138532670808403983), 31 December 2026 (UTC), read 1 January 2027.
[^9]: Rahul Patil, [statement on Anthropic's X account](https://x.com/AnthropicAI/status/2138823724597948788), 1 January 2027 (UTC), read the same day.
