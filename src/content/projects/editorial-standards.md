---
title: Editorial standards that people and AI both follow
summary: I turned review feedback into writing rules a reviewer can check, a guide for writing to leadership, and message spines that fix what a launch can claim. The same rules reach writers as a checklist, AI as instructions, and drafts as lint checks.
tags:
  - Editorial Standards
  - Content Governance
  - Style Guides
  - AI Systems
role: Senior Content Designer; author and maintainer of the standards, editor and publisher
platform: Claude, Skilljar, Appcues, Google Drive
timeline: "2026"
order: 7
featured: false
cardTitle: Editorial standards
thumb: /images/editorial-standards/one-rule-three-readers.svg
teaser: Review feedback turned into rules a person, an AI, and a script can each check.
tracks:
  - content
  - ai
skills:
  - style-guides
  - ux-writing
  - quality-assurance
  - content-engineering
  - cross-functional
  - ai
eyebrow: "Content standards · People and AI"
context: |
  We had style guidance, but it failed in three ways. Soft rules didn't hold, AI drafts carried their own habits, and claims drifted from their sources.

  I write and maintain the standards our customer education content follows, and I edit and publish the team's courses.
tile:
  color: butter
  device: browser
---

<figure class="case-figure">
  <img src="/images/editorial-standards/one-rule-three-readers.svg" alt="One rule, no em dashes, shown in three forms. For people: a line in the pre-send checklist. For AI: a hard rule in the instructions file. For drafts: a lint error with a suggested fix.">
  <figcaption>Each standard is written once and delivered three ways, so it holds whether a person or an AI wrote the first draft.</figcaption>
</figure>

## My role

I write and maintain the standards our customer education content follows:

- The writing contract for Academy courses, which applies GoFundMe Pro's brand voice to lessons
- Copy rules for in-app guides
- A writing guide for messages to leadership
- Message spines that set the approved terms and claims for a launch

I guided a team of four content creators who produced written and multimedia content for onboarding and product adoption. I also edit and publish the team's courses, so I see where the standards hold and where they fail.

## The problem

We had style guidance. It failed in three ways.

- **Soft rules didn't hold.** In a review of nine courses, bold lines stood in for headings in six, and em dashes appeared in five. Both rules were already written down.
- **AI drafts carried their own habits.** Readers spot machine-written phrasing quickly. Once they do, they trust the rest of the message less.
- **Claims drifted from their sources.** A course revision failed QA with eight accuracy failures. Each one was a claim taken from internal planning material instead of a product source.

## What I did

### Wrote rules a reviewer can check

Every rule names a pattern, shows a before and after, and gives the fix. Where a rule has a reason a writer might question, the reason sits next to it.

| Rule | Why | Who checks it |
| --- | --- | --- |
| UI verbs come from a closed list: select, go to, open, turn on, enter | One word covers mouse, keyboard, and touch, and every lesson reads the same way | Linter, then the editor |
| A bold line is never a heading | The LMS and screen readers build navigation from real heading tags | Linter |
| No roadmap timing in published content | A stale date takes five minutes to fix in a draft. After publishing, it costs trust | Linter |
| Headings make sense out of context | Learners scan the navigation list before they read | Editor |
| A number keeps its source and its qualifier | A reader who checks will notice a generous rounding | The message spine, then the accuracy reviewer |

Some rules need a test more than a list. For UI verbs, the test is whether the verb points at something on screen. "Choose a ticket structure that fits how your guests buy" passes. "Choose **Welcome Message** from the dropdown" fails.

I also mark which rules are preferences. We avoid "hit" in every sense, because some nonprofits are sensitive to the word. We use "see" seldom, and only as a preference. Forcing it out everywhere makes sentences read as strained.

### Made the rules usable by people

In October 2026, I pulled the rules that apply beyond courses into a writing guide anyone can pick up:

- **AI writing patterns.** Sixteen patterns that make text read as machine-written, each with a before, an after, and a fix.
- **Writing best practices.** Lead with the point, be specific, match claims to evidence.
- **Writing for leadership.** Covered below.
- **A pre-send checklist.** About two minutes, run before anything goes to leadership.
- **A worked example.** One status update, before and after, with each change mapped to its rule.

The worked example is where I tell new readers to start. Its subject line shows most of the guide in one change:

| Version | Subject line |
| --- | --- |
| Before | Quick update on the onboarding project |
| After | Decision needed by Oct 9: $18K contractor to hold the Nov 4 onboarding launch |

The numbers in the example are illustrative, and the guide says so. In a real message, every number needs a source the writer can point to.

<figure class="case-figure">
  <img src="/images/editorial-standards/worked-example.svg" alt="A status update to leadership shown before and after editing. The before version opens with a greeting and buries a budget request below the opening. The after version puts the request, the amount, and the deadline in the subject line and first sentence. Labels name the rule behind each change.">
  <figcaption>The guide's worked example. Each change maps to a named rule, so an edit teaches the rule.</figcaption>
</figure>

### Wrote for leadership review

Senior leaders often read a subject line and two sentences, then decide whether to keep going. The leadership section is built around that.

- **Put the bottom line up front.** The first two sentences answer two questions. What do you need from me, and by when? Why does it matter?
- **Label the message type** in the subject line: Decision needed, Input needed, FYI, or Heads up.
- **Recommend, then show the options.** Two or three options, each with its cost, main benefit, and main risk.
- **Deliver bad news early and plainly.** The problem goes in the first line, followed by what we're doing and what we need.
- **State confidence once.** High, medium, or unknown, with the reason.

The section ends with three templates to copy: a decision request, a status update, and an escalation.

### Made the rules usable by AI

The guide ships with an instructions file, so Claude follows the same rules a person does. It tells Claude to:

- Read every file in the guide before drafting or editing
- Never invent numbers, dates, names, or quotes, and mark anything unconfirmed as a placeholder
- Return the edited text first, then list what changed, grouped by rule
- Raise any judgment call, such as a cut paragraph, as a question for the writer
- Run the pre-send checklist on its own output before returning it

For courses, the mechanical rules also run as lint checks before any reviewer reads a draft. The AI content pipelines case study covers how those checks work.

### Fixed what a launch can claim

Style rules don't catch a wrong claim. For that I write a message spine: one file that holds the approved terms and claims for a launch, read before anyone writes copy.

**Recurring giving season, August 2026.** I checked each claim we planned to use against its primary source. The spine lists every approved claim with the source's exact wording and a link. It also has a "Do not use" list for claims that failed the check, each with the reason. Some had no public source. Some misstated the source. One had gone out of date.

The rules it sets:

- Use the published figure. A generous rounding gets noticed.
- Reproduce the source's qualifier along with its number.
- Cite the archived link when the live page will change next quarter.
- When two numbers seem to conflict, say what each one measures.

**Campaign builder migration, in progress.** I wrote this spine after the course revision above failed QA. It adds rules for terms:

- Customer-facing words come from the live landing page.
- Internal project and platform names never appear in customer copy.
- Each message matches the vocabulary of the surface it sits next to.
- One noun stays the same across in-app messages, the landing page, and the emails.

The spine closes with the line that makes it enforceable: a claim that isn't in the file isn't approved. This work is still in flight, so I have no results to report from it yet.

### Kept the rules current

Standards go stale unless someone owns the changes.

- **Rules change through a log.** Each author keeps house rules that apply right away. Rules for the whole team come to me, and I merge them into the next release. The registry holds 32 approved rules and 2 rejected proposals, each with a date.
- **The rule text wins over its summary.** One rule read as if it covered a whole pattern and reached only one sentence shape. A few weeks later I widened it, and the registry now warns against trusting a one-line summary.
- **Examples obey the rules too.** A review proposed a new rule that the sample lesson itself broke. Drafters follow the sample over the rulebook, so the sample needed the same fix.
- **Anyone can add a pattern.** The writing guide asks readers to add what they spot, with a before and after.

## Results

- Courses drafted with the team plugin pass the same linter and two reviewers before I edit and publish them.
- The writing rules reach a person as a checklist, Claude as an instructions file, and a script as lint checks.
- The four content creators I guided worked from the writing guide and the course standards.
- Before the checks, bold lines stood in for headings in 6 of 9 courses and em dashes appeared in 5 of 9. The linter now catches both before a reviewer reads the draft.

I can't yet show that the standards changed an outcome outside the course pipeline. The turnaround result in the AI content pipelines case study is the closest measure, and it reflects the whole pipeline.

## What I learned

A standard holds when it names a pattern, shows the fix, and has an owner who decides how it changes. Claims need the same care as style. Eight sourcing failures stopped a course revision that no style fix would have saved.
