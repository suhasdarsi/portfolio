---
description: "Twenty-one words from game design, interface design, distributed systems, security and logic that turn a vague request to an AI model into a precise one."
line: "Twenty-one words that turn a vague request into a precise one."
topics: ["Building with AI"]
stage: seedling
short: "Words you can ask for"
pubDate: 2026-12-06T18:00:59-08:00
---

[Lauren (@poteto) posted](https://x.com/poteto/status/2128224903812006072) a short list with one line on top: *learn new words. you can only ask for what you can imagine.*

I think that line is right, and it matters more now than before. When you build with an AI model, your vocabulary is your interface. If you can only say "make it feel snappier", you get a guess. If you can say "add optimistic UI and a skeleton state to cut perceived latency", you get much closer to what you meant. You can describe a thing without knowing its name, but then you do all the describing yourself, and you only think to ask for things you know exist.

A precise word does three jobs at once. It names the thing, it points at a known family of solutions, and it gives you a way to check the result. Here are the twelve words from Lauren's list, grouped by where they come from, with what each one lets you ask for.

## From game feel

Game designers have spent decades on why one jump feels good and another feels wrong. Their words describe small tricks that make a game feel fair and make hits feel heavy.

**Coyote time.** For a short window after a character leaves a ledge, the game still accepts a jump. The name comes from the cartoon coyote, who runs off the cliff and hangs in the air before he looks down. The window is short, often a handful of frames, and tuned per game. Players notice it only when it's missing and the game feels unfair. It is a different trick from a jump buffer, which accepts a jump pressed just *before* landing. *Ask for:* "a short grace window after the input stops being valid, so a near miss still counts."

**Hitstop.** At the moment a hit lands, the game freezes the action for a few frames. In fighting games both characters stop, and stronger attacks usually freeze for longer. The pause makes the hit feel heavy. It also goes by hit freeze and hitlag. *Ask for:* "a brief hold at the moment an action lands, so it feels like it connected."

![Three frames of a punch: the wind-up, a single high-contrast impact frame with burst lines, and the follow-through.](illustrations/impact-frame.svg)

**Impact frame.** An animation term: a single exaggerated frame at the moment of impact, often stark, high-contrast or flat in colour. The eye barely registers it, but the hit reads as stronger. An impact frame is often shown during the hold that hitstop creates. *Ask for:* "one exaggerated, high-contrast frame at the moment of impact, held for a frame or two," rather than a vague "more punch."

## From interface and systems design

These words describe how a product feels to use, and how it behaves when part of it fails.

**Perceived latency.** How slow something feels, which isn't the same as how slow it is. Jakob Nielsen's response-time limits, which he traces back to Robert Miller (1968) and Card and colleagues (1991), give the rough lines: about 0.1 seconds feels instant, about 1 second is where people notice the wait but keep their train of thought, and about 10 seconds is the limit of their attention. What you show while waiting changes how long it feels.

Streaming text works the same way: the first words arrive early, even though the full answer takes as long as before. *Ask for:* "reduce perceived latency" and you open up skeleton screens, streaming and instant feedback, not only faster servers.

![A like button fills the moment you tap it. If the server saves the like, it stays filled. If the save fails, it empties again with a short note.](illustrations/optimistic-ui.svg)

**Optimistic UI.** Show the result of an action before the server confirms it, and roll back if it fails. A like button that turns red the moment you tap it is optimistic. It suits actions that rarely fail, such as a like or a reorder, and not a payment. *Ask for:* "update the interface optimistically and undo cleanly on failure." The second half is the part people forget.

**Graceful degradation.** When a part fails, the system keeps working at reduced capability instead of falling over. (In web design it means a site that still works in older browsers.) If the model provider is down, search still works and the AI summary shows a short notice. *Ask for:* "what does this screen do when each dependency fails?" The answer should be a plan, not a blank page. A related point, at company scale, is in [[Your AI Vendor Is Your Biggest Hub]].

**Progressive disclosure.** Keep the main screen to what most people need, and defer advanced or rarely used features to a secondary screen. Nielsen Norman Group describes it as making an interface easier to learn and less error-prone. Basic settings up front, advanced settings behind a toggle. *Ask for:* "progressive disclosure for the settings page" instead of "make it less cluttered."

**Information scent.** The cues that tell a person whether a link or button leads to what they want. The term comes from information foraging theory, which Peter Pirolli and Stuart Card developed at Xerox PARC by borrowing from how animals forage for food. People judge where a path leads from the cues in front of them, such as link text and headings, and follow the strongest scent. A menu item called "Resources" tells you little. "Pricing" tells you a lot. *Ask for:* "audit the navigation for information scent." That points the model at labels and the user's goal, not at visual polish.

## From distributed systems

These words come from people who prove things about programs that run on many machines at once. They matter more as AI agents run tasks in parallel and share state.

![Safety: a program moves from start to running and never reaches the bad state. Liveness: the program may loop while running, but every path ends at done.](illustrations/safety-liveness.svg)

**Liveness.** The promise that something good eventually happens: every request gets an answer, every job finishes. Its partner is *safety*, the promise that nothing bad ever happens. Leslie Lamport introduced the split in the 1970s, and Alpern and Schneider later made liveness precise. A system that does nothing at all is perfectly safe and has no liveness. *Ask for:* "state the liveness property: what must eventually happen, and what guarantees it?"

**Deadlock freedom.** The promise that the system never reaches a state where every part waits on another part forever. Two agents that each hold a file the other needs, and wait politely, are deadlocked. *Ask for:* "show that this locking order is deadlock-free," or "what happens if both workers grab resources in the opposite order?"

**Linearizability.** Maurice Herlihy and Jeannette Wing defined it for concurrent objects in 1990. Each operation appears to take effect at a single instant somewhere between when it starts and when it returns, and operations that don't overlap keep their real-time order. If a write finishes before your read starts, your read sees that write or a later one. *Ask for:* "does this store need to be linearizable, or is eventual consistency enough?" That one question replaces a long, vague conversation about "keeping data in sync."

## From logic

**Vacuously true.** A statement about all members of an empty group is true because there's nothing to break it. "Every unicorn in this room is purple" is true, because there are no unicorns in this room. This is my favourite word on the list for work with AI models, because "all tests passed" is vacuously true when no tests ran. I wrote about a related habit, checking the work with something other than the model's own report, in [[Design With an Artifact, Ship With a Verifier]]. *Ask for:* "show me how many checks ran, and fail if the number is zero."

## More words I'd add

Lauren's list stops there. Here are nine more I'd add, in the same groups.

### Interface design

**Affordance.** What an object lets you do, as the person using it can perceive it. Donald Norman brought the word into design from the psychologist James Gibson. A flat button that looks like a label has a weak one. In the 2013 edition of *The Design of Everyday Things* he added *signifier* for the cue itself, such as a shadow or an arrow. *Ask for:* "make it obvious this card can be dragged, using a visible handle, not a tooltip."

**Debounce.** Wait until a burst of events stops, then act once. Search-as-you-type is the usual case: run the search after the typing pauses, not on every key. Its sibling *throttle* acts at a steady maximum rate while events keep coming, which suits scroll handlers. *Ask for:* "debounce the search input" or "throttle the scroll handler to once per frame." They solve different problems.

### Systems and security

**Idempotency.** Doing the same operation twice has the same effect as doing it once. Stripe's API uses a client-chosen idempotency key so that a retry after a network error doesn't create a second payment. *Ask for:* "make this endpoint idempotent, so a retried request can't charge twice."

**Backpressure.** The receiver tells the sender to slow down, so a fast producer can't bury a slow consumer. The Reactive Streams standard builds it in: the subscriber requests a number of items and the publisher sends no more. *Ask for:* "what happens when the producer is faster than the consumer? Bound the queue and push back."

**Circuit breaker.** Wrap calls to a remote service. After enough failures, stop calling it for a while and fail fast, then test it again later. Michael Nygard popularised the pattern in *Release It!*, and Martin Fowler's write-up of it is short and clear. It differs from a retry, which keeps trying. *Ask for:* "put a circuit breaker around the model API, with a fallback when it's open." This pairs with graceful degradation above.

**Least privilege.** Every program and user should run with only the privileges the job needs. Saltzer and Schroeder listed it among their protection design principles in 1975. It matters for agents: an agent that only needs to read one folder shouldn't hold a token that can delete the repository. *Ask for:* "list the permissions this agent needs and remove the rest."

### Logic and testing

**Invariant.** A condition that must stay true across a loop, an object's life or a system's operation. In design by contract, a class invariant is set up when an object is created and every operation must preserve it. "An account balance is never negative" is one. *Ask for:* "state the invariants of this module and add a check or test for each."

**Flaky test.** A test that sometimes passes and sometimes fails on the same code. Martin Fowler's advice is to quarantine such tests, then fix the cause: shared state, timing, remote services. Left alone, they teach everyone to ignore red builds. *Ask for:* "find why this test is flaky and remove the non-determinism, don't just add a retry."

**Chesterton's fence.** Don't remove a rule or a piece of code until you know why it was put there. G. K. Chesterton made the point in *The Thing* (1929) with a fence across a road. The short version often quoted, "don't ever take a fence down until you know the reason why it was put up," is a paraphrase, not his wording. Models are quick to delete odd-looking code. *Ask for:* "before removing this check, find where it came from and what it protects."

## Why this matters for building with AI

Each of these words is a compressed spec. Saying "optimistic UI" tells the model what to build, what failure case to handle, and what a reviewer should check. Saying "make it feel faster" tells it none of that.

It works in the other direction too. When a model's output feels wrong and you can't say why, the missing piece is often a word you don't know yet. The unfair jump needed coyote time. The confident report needed someone to ask whether it was vacuously true.

So the practice is simple: collect words. When something feels right in a game, an app or a system, find out what its makers call it. That's how the list of things you can ask for grows.
