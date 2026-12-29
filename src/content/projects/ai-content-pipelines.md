---
title: Making on-brand content faster with AI and human review
summary: I built AI pipelines that handle the formatting and style checks, so our team can spend its time on the content itself, and a person reviews every step. Course turnaround dropped from six or more weeks to three or fewer. The pipelines also show us what users ask about most, which led to a CRM directory that helped cut CRM support questions from onboarding customers by about 40%.
tags:
  - AI Systems
  - Content Engineering
  - Editorial Governance
  - Quality Assurance
role: Senior Content Designer; designer, builder, editor, and publisher
platform: Claude, Skilljar, Highspot, Appcues, Figma, Google Drive
timeline: "2026"
order: 6
featured: false
home: false
cardTitle: "Quality content, faster, with AI"
thumb: /images/ai-content-pipelines/rule-to-check.svg
teaser: Course turnaround from 6+ weeks to 3 or fewer, with a person reviewing every step.
tracks: ["ai", "learning"]
skills:
  - ai
  - content-engineering
  - quality-assurance
  - style-guides
  - curriculum
  - in-app
  - help-center
results:
  - value: 6+ → ≤3 wks
    label: course turnaround, about twice as fast
  - value: ~40%
    label: fewer CRM support questions from onboarding customers (rough estimate)
  - value: "~10"
    label: people across 3 teams using the pipelines
eyebrow: "Content operations · AI"
context: |
  A small team supported courses, in-app guides, and videos for a growing product, and a course could take six weeks or more from intake to publish. We had clear style guidelines, but applying them by hand, along with the HTML and formatting, took review time away from accuracy and teaching.

  I designed and built three content pipelines in Claude: one for courses, one for in-app guides, and one that reads questions from support and account executives. I packaged the course pipeline as plugins my team installs, I own the standards the pipelines enforce, and I edit and publish what teammates draft with them.
outcome: "Course turnaround dropped from 6+ weeks to 3 or fewer"
tile:
  color: sky
  device: browser
  stat: "Course turnaround cut in half"
---

<figure class="case-figure">
  <img src="/images/ai-content-pipelines/ai-pipeline.svg" width="1200" height="504" alt="Course pipeline in nine steps: intake, research, outline, rigor check, draft, shared review, QA, formatting, and lessons learned. A person approves each step before the next one runs. An arrow from lessons learned loops back to the drafting rules.">
  <figcaption>Every step stops for a person to approve. The last step feeds approved rules back into the first draft of the next course.</figcaption>
</figure>

## Start with what users are asking

One agent reads the content questions our support team asks and the questions account executives hear from users. It runs on a weekly and monthly schedule, groups the questions into themes tied to company priorities, and recommends edits or new content, citing its evidence. A person decides what we make.

This year, we focused on CRMs because they were the number one driver of support cases during onboarding. Users had a lot of questions about which one to choose, so we built a directory that guides them to the right CRM for their organization, then added it to our onboarding content and to account executives' workflows. After that, CRM support questions from onboarding customers fell by about 40%, by our rough estimate.

Those questions also led us to update the Salesforce setup articles in our help center.

## Automate the formatting and style checks

Our style guidelines were already written down, so I turned the ones a script can check into automatic checks, and had the pipeline handle the HTML and formatting. Take one rule: a bold line standing alone is never a heading, because Skilljar and screen readers build a lesson's navigation from real heading tags. A script now flags it before anyone reviews the draft.

<figure class="case-figure">
  <img src="/images/ai-content-pipelines/rule-to-check.svg" width="1200" height="530" alt="Three panels. Panel one, the rule: a bold line standing alone is never a heading. Panel two, the check: a linter finding that reads error, bold-as-heading, use a real heading. Panel three, the result: the same lesson before and after, with two new entries in the lesson navigation after the fix.">
  <figcaption>One rule from the style guide, the check that enforces it, and the fix it produces.</figcaption>
</figure>

Other checks cover our approved UI verbs, long sentences and lists, brand names, links, and image placeholders. The checks suggest, and a reviewer confirms each fix in context.

The first version leaned on long written guidance and too many rounds of QA. In the next version, I trimmed the guidance and moved more of the rules into the linter, which made the pipeline more automatic and used fewer tokens.

## Keep people on the decisions that matter

The pipeline stops after every step and waits for a person, and the most important reviews come before any drafting, when a change takes minutes:

- **Intake checklist.** Which priority the course serves, its timing, dependencies, and overlap with existing courses.
- **Outline approval.** Drafting can't start until a person approves the plan.
- **Rigor check.** A separate agent reads the approved plan like a skeptical reviewer. Can we observe each objective? Is each example real? The [Academy case study](/projects/academy-redesign) shows it at work on one course.

After drafting, an accuracy reviewer and an editor, both AI agents, produce one list of suggested fixes. Safe fixes are applied, and judgment calls go to the author. I edit every course before it's published. When the same fix keeps coming up, the pipeline proposes a new rule, and a person approves or rejects it.

## The same pattern for other teams

I packaged the workflow as two plugins, one for Academy courses in Skilljar and one for internal training and sales enablement in Highspot, so everyone works from the current version while keeping their own house rules.

The in-app pipeline follows the same steps. It ranks what deserves an in-app guide, waits for a person to approve each one, then drafts the copy, builds the Figma frame, and reviews performance after launch. If an article or a product change would solve the confusion better, it routes the request there.

## Results

- Course turnaround dropped from **six or more weeks to three or fewer**, about twice as fast.
- CRM support questions from onboarding customers fell by **about 40%** (a rough estimate) after we built the directory and added it to onboarding content and account executives' workflows.
- About **10 people across 3 teams** use the pipelines, and at peak **four contributors** were producing courses at once.
- Reviews moved from HTML and style rules to accuracy, voice, and teaching quality.

## What I learned

AI helps most when it takes the repeatable work off people's plates. With the formatting and style rules automated, we could make content quickly, keep it on brand, and give our attention to whether it helps users.
