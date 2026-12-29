---
title: Halving course turnaround with governed AI pipelines
summary: Reviews kept catching the same mechanical errors in our AI-assisted courses. I traced them across nine revision reports, turned the rules they broke into automatic checks, and put a person's approval at every step. Course turnaround dropped from six or more weeks to three or fewer, about 10 people across 3 teams now use the pipelines, and an agent that reads questions from the field helps us choose what to make next.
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
cardTitle: "Faster course writing with AI"
thumb: /images/ai-content-pipelines/rule-to-check.svg
teaser: Course turnaround from 6+ weeks to 3 or fewer, with a person approving every step.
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
  - value: "~10"
    label: people across 3 teams using the pipelines
  - value: 120+
    label: in-app guide drafts since April 2026
eyebrow: "Content operations · AI"
context: |
  A small team supported courses, in-app guides, and videos for a growing product, and a course could take six weeks or more from intake to publish. We were already drafting with AI, and our style rules were detailed and written down, but reviews still caught the same mechanical errors on almost every course. Every round spent on formatting was a round not spent on accuracy and teaching.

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

## Found the pattern before building anything

In July 2026, I went through nine revision reports and feedback logs from the first version of the workflow. I ranked each defect by how many courses it affected and whether a script could catch it.

| Defect | Courses affected | Can a script catch it? |
| --- | --- | --- |
| Bold lines used as headings | 6 of 9 | Yes |
| Em dashes in body copy | 5 of 9 | Yes |
| Unsourced stats, stale or broken links | 5 of 9 | Partly |
| Scope drift, or lessons that contradict each other | 5 of 9 | No, it takes judgment |
| Marketing or AI-pattern phrasing | 4 of 9 | Partly |

Two findings sat behind the table. Every expensive late rewrite traced back to an outline that was missing or never reviewed, and most mechanical defects arrived when drafts were pasted in from Google Docs. One feedback log named the cause: "Soft rules don't survive drafting at speed." So the plan had two halves: a script would take every rule a script can check, and people would spend their attention on scope, accuracy, and voice.

## Turned rules into checks

Take one rule. Our style says a bold line standing alone is never a heading, because Skilljar and screen readers build a lesson's navigation from real heading tags, and a bold line shows up in neither. The linter flags any line that is only bold text, unless it's one of the template's field labels.

```python
# Simplified from the linter
bold_only = re.match(r"^\*\*([^*]+)\*\*:?$", line)
if bold_only and label not in TEMPLATE_FIELD_LABELS:
    add(line_number, "bold-as-heading", "error", line,
        "a bold line standing alone; use a real ### or #### heading")
```

<figure class="case-figure">
  <img src="/images/ai-content-pipelines/rule-to-check.svg" width="1200" height="530" alt="Three panels. Panel one, the rule: a bold line standing alone is never a heading. Panel two, the check: a linter finding that reads error, bold-as-heading, use a real heading. Panel three, the result: the same lesson before and after, with two new entries in the lesson navigation after the fix.">
  <figcaption>One rule from the style guide, the check that enforces it, and the fix it produces. This defect appeared in 6 of 9 courses before the check existed.</figcaption>
</figure>

The linter also checks UI verbs against our approved list, long lists and sentences, roadmap timing, leftover internal notes, legacy brand names and links, and image placeholders. It runs before any reviewer reads a word, and again when drafts come back from shared review, so anything new in the second report is import damage that gets fixed before QA. Its findings are candidates, and a reviewer still confirms each one in context.

## Put the gates where rework is cheap

The pipeline stops after every step and waits for a person, and three gates sit in front of drafting:

- **Intake checklist.** Which priority the course serves, its timing, dependencies, and overlap with existing courses. A blank stops the pipeline.
- **Outline approval.** Drafting can't start without it, because reshaping a plan takes minutes and reshaping finished drafts takes days.
- **Rigor check.** A separate agent reads the approved plan like a skeptical reviewer. Can we observe each objective? Is each example real? It returns pass, pass with conditions, or send back to outline. The [Academy case study](/projects/academy-redesign) shows it at work on one course.

## Cut the review down to what improves the content

QA began as a council of eight specialist reviewers, each grading every lesson through one lens, and a course took three or four rounds. It was more review than the work needed. A look at 25 QA rounds showed two specialists auditing the same thing in 7 of the 16 rounds they shared, so I merged them. For the version the team installs, I kept the two jobs that improved content most, an accuracy reviewer and an editor, who produce one fix list. Safe fixes are applied, judgment calls go to the author, and review ends after two rounds.

## Kept people in charge of the rules

After review, a lessons-learned step proposes new rules from fixes that kept coming up, but it never applies them. The author approves or rejects each one, and the reason is logged either way. The registry holds 32 approved rules and 2 rejected proposals. I packaged the workflow as two plugins, one for Academy courses in Skilljar and one for internal training and sales enablement in Highspot, so everyone works from the current version while keeping their own house rules.

## The same pattern for in-app guides

The in-app pipeline reads incoming requests and the backlog, ranks what deserves an in-app guide, waits for a person to approve each one, then drafts the brief and copy, builds the Figma frame, and reviews performance after launch. It picks the smallest useful fix, so if an article or a product change would solve the confusion better, it routes the request there. Every review ends in a decision to keep, change, or retire the guide.

## Letting users' questions decide what we make

A third agent reads the content questions our support team asks and the questions account executives hear from users. It runs on a weekly and monthly schedule, clusters the questions into themes tied to company priorities, and recommends edits or new courses, citing its evidence. It also checks whether help articles cited by live courses have changed, so we know which courses to recheck.

This year, the theme that mattered most was CRMs. Users had a lot of questions about which one to choose, especially while they were onboarding. We built a directory that guides them to the right CRM for their organization, and we updated the Salesforce setup articles in our help center. Helping users make that choice early reduced support cases.

## Results

- Course turnaround dropped from **six or more weeks to three or fewer**, about twice as fast.
- About **10 people across 3 teams** use the pipelines, and at peak **four contributors** were producing courses through the same one.
- The in-app pipeline has produced **120+ guide drafts** since April 2026. That counts drafts, and each guide's live status is tracked separately.
- Questions from the field led to a **CRM directory** and updated Salesforce setup articles, and helping users choose a CRM early **reduced support cases**.
- Reviews moved from formatting to accuracy, voice, and teaching quality.

## What I learned

AI drafting is only as reliable as the standards it's held to, and making those standards explicit and testable did more for quality than better prompts did. The slowest steps earned their time: every expensive rewrite this workflow has seen traces back to an outline someone waved through.
