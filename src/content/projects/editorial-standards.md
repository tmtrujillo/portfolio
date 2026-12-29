---
title: Editorial standards that people and AI both follow
summary: Our style rules were written down but kept breaking, especially in AI drafts. I rewrote them as rules a reviewer can check, delivered each one to writers as a checklist, to AI as instructions, and to drafts as lint checks, and added message spines that fix what a launch can claim.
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
home: false
cardTitle: "Style rules for people and AI"
thumb: /images/editorial-standards/one-rule-three-readers.svg
teaser: Review feedback turned into rules a person, an AI, and a script can each check.
tracks: ["ai", "design"]
skills:
  - style-guides
  - ux-writing
  - quality-assurance
  - content-engineering
  - cross-functional
  - ai
eyebrow: "Content standards · People and AI"
context: |
  We had style guidance, but it didn't hold. In a review of nine courses, bold lines stood in for headings in six and em dashes appeared in five, though both rules were already written down. AI drafts brought their own habits, and readers who spot machine-written phrasing trust the rest of a message less. Claims also drifted from their sources: one course revision failed QA with eight accuracy failures, each a claim taken from internal planning material instead of the product.

  I write and maintain the standards our customer education content follows: the writing rules for Academy courses, copy rules for in-app guides, a writing guide for messages to leadership, and message spines that set the approved terms and claims for a launch. I guided four content creators who worked from them, and I edit and publish the team's courses, so I see where the standards hold and where they fail.
tile:
  color: butter
  device: browser
---

<figure class="case-figure">
  <img src="/images/editorial-standards/one-rule-three-readers.svg" width="1200" height="496" alt="One rule, no em dashes, shown in three forms. For people: a line in the pre-send checklist. For AI: a hard rule in the instructions file. For drafts: a lint error with a suggested fix.">
  <figcaption>Each standard is written once and delivered three ways, so it holds whether a person or an AI wrote the first draft.</figcaption>
</figure>

## Rules a reviewer can check

Every rule names a pattern, shows a before and after, and gives the fix. Where a writer might question a rule, the reason sits next to it, along with who checks it.

| Rule | Why | Who checks it |
| --- | --- | --- |
| UI verbs come from a closed list: select, go to, open, turn on, enter | One word covers mouse, keyboard, and touch, and every lesson reads the same way | Linter, then the editor |
| A bold line is never a heading | The LMS and screen readers build navigation from real heading tags | Linter |
| No roadmap timing in published content | A stale date takes five minutes to fix in a draft, and costs trust once published | Linter |
| Headings make sense out of context | Learners scan the navigation before they read | Editor |
| A number keeps its source and its qualifier | A reader who checks will notice a generous rounding | The message spine, then the accuracy reviewer |

I also mark which rules are preferences, because forcing a preference everywhere makes sentences read as strained.

## One set of rules, three readers

**For people**, I pulled the rules that apply beyond courses into a writing guide anyone can pick up. It covers sixteen patterns that make text read as machine-written, each with a fix, plus a section on writing for leadership and a two-minute checklist to run before anything goes to leadership. Its worked example shows most of the guide in one subject line:

| Version | Subject line |
| --- | --- |
| Before | Quick update on the onboarding project |
| After | Decision needed by Oct 9: $18K contractor to hold the Nov 4 onboarding launch |

The numbers in the example are illustrative, and the guide says so.

<figure class="case-figure">
  <img src="/images/editorial-standards/worked-example.svg" width="1200" height="752" alt="A status update to leadership shown before and after editing. The before version opens with a greeting and buries a budget request below the opening. The after version puts the request, the amount, and the deadline in the subject line and first sentence. Labels name the rule behind each change.">
  <figcaption>The guide's worked example. Each change maps to a named rule, so an edit teaches the rule.</figcaption>
</figure>

**For AI**, the guide ships with an instructions file so Claude follows the same rules a person does. It tells Claude to read the whole guide before drafting, never invent numbers, dates, names, or quotes, return the edit first and then what changed, raise judgment calls as questions for the writer, and run the checklist on its own output.

**For drafts**, the mechanical rules run as lint checks before any reviewer reads a course. The [AI content pipelines case study](/projects/ai-content-pipelines) shows how those checks work.

## Message spines for what a launch can claim

Style rules don't catch a wrong claim, so for each launch I write a message spine: one file with the approved terms and claims, read before anyone writes copy.

For our recurring giving season in August 2026, I checked each planned claim against its primary source. The spine lists every approved claim with the source's exact wording and a link, and a "do not use" list of claims that failed, each with the reason: no public source, a misstated source, or an out-of-date one. For the campaign builder migration, I added rules for terms, so the words users see come from the live landing page and internal project names never reach users. Both spines end with the same rule: a claim that isn't in the file isn't approved.

## Keeping the rules current

Standards go stale unless someone owns the changes. Each writer keeps house rules that apply right away, and rules for the whole team come to me to merge into the next release. The registry holds 32 approved rules and 2 rejected proposals, each with a date and reason, so the same idea doesn't come back without new evidence. Examples follow the rules too, since drafters copy the sample lesson before they read the rulebook.

## Results

Before the checks, bold lines stood in for headings in 6 of 9 courses and em dashes appeared in 5 of 9. The linter now catches both before a reviewer reads a draft. Courses drafted with the team plugin pass the same linter and two reviewers before I edit and publish them, and the four content creators I guided worked from the writing guide and course standards.

I can't yet show that the standards changed an outcome outside the course pipeline. The turnaround result in the AI content pipelines case study is the closest measure, and it reflects the whole pipeline. The migration spine is still in flight, so it has no results yet.

## What I learned

A standard holds when it names a pattern, shows the fix, and has an owner who decides how it changes. Claims need the same care as style: eight sourcing failures stopped a course revision that no style fix would have saved.
