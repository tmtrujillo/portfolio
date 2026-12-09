---
title: Halving course turnaround with governed AI pipelines
summary: I studied nine revision reports, turned our most-broken style rules into automatic checks, and put approval gates where rework is cheapest. Course turnaround dropped from six or more weeks to three or fewer, with up to four contributors producing at once.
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
cardTitle: AI content pipelines
thumb: /images/ai-content-pipelines/rule-to-check.svg
teaser: Course turnaround from 6+ weeks to 3 or fewer, with a person approving every step.
tracks:
  - ai
  - enablement
  - content
skills:
  - ai
  - content-engineering
  - quality-assurance
  - style-guides
  - curriculum
  - in-app
results:
  - value: 6+ → ≤3 wks
    label: course turnaround, about twice as fast
  - value: "4"
    label: contributors producing courses at peak
  - value: 120+
    label: in-app guide drafts since April 2026
eyebrow: "Content operations · AI"
context: |
  A small team supported courses, in-app guides and videos for a growing product. A course could take six weeks or more from intake to publish.

  We already drafted with AI, and our style rules were written down. Reviews still caught the same mechanical errors on almost every course.
outcome: "Course turnaround dropped from 6+ weeks to 3 or fewer"
tile:
  color: sky
  device: browser
  stat: "Course turnaround cut in half"
---

<figure class="case-figure">
  <img src="/images/ai-content-pipelines/ai-pipeline.svg" alt="Course pipeline in nine steps: intake, research, outline, rigor check, draft, shared review, QA, formatting, and lessons learned. A person approves each step before the next one runs. An arrow from lessons learned loops back to the drafting rules.">
  <figcaption>Every step stops for a person to approve. The last step feeds approved rules back into the first draft of the next course.</figcaption>
</figure>

## My role

I designed and built three content pipelines in Claude: one for courses, one for in-app guides, and one that reads questions from the field. I packaged the course pipeline as plugins my team installs.

Teammates use the same process to draft their own courses. I pull their drafts from our shared Drive, edit them, and publish. I own the standards the pipelines enforce, and I decide which new rules reach the whole team.

## The problem

A small team supported courses, in-app guides, and videos for a growing product. A course could take six weeks or more from intake to publish.

We were already drafting with AI, and our style rules were detailed and written down. Reviews still caught the same mechanical errors on almost every course. Every round spent on formatting was a round we didn't spend on accuracy and teaching.

## What I did

### Found the pattern before building anything

In July 2026, I went through nine revision reports and feedback logs from the first version of the workflow. I ranked each defect by how many courses it affected and marked whether a script could catch it.

| Defect | Courses affected | Worst case | Can a script catch it? |
| --- | --- | --- | --- |
| Bold lines used as headings | 6 of 9 | About 19 in one course | Yes |
| Em dashes in body copy | 5 of 9 | 56 in one course | Yes |
| Unsourced stats, stale or broken links | 5 of 9 | A broken anchor link | Partly |
| Scope drift, or lessons that contradict each other | 5 of 9 | One near-rewrite | No. It takes judgment |
| Marketing or AI-pattern phrasing | 4 of 9 | | Partly |

Two more findings sat behind the table:

- Four of the nine courses had run without a formal outline. Every expensive late rewrite traced back to an outline that was missing or never reviewed.
- Most mechanical defects arrived when drafts were pasted in from Google Docs.

One feedback log named the cause: "Soft rules don't survive drafting at speed." The rules lived in prose. They worked only when the drafting agent remembered to apply them and a reviewer remembered to check.

So the plan had two halves. A script would take every rule a script can check. People and review agents would spend their attention on scope, accuracy, and voice.

### Turned rules into checks

Here is one rule, start to finish.

**The rule.** Our brand style says a bold line standing alone is never a heading. Skilljar builds each lesson's navigation from real heading tags, and screen readers use the same tags. A bold line shows up in neither, so the learner loses a way to find that section.

**The check.** The linter flags any line that is only bold text, unless it's one of the template's field labels.

```python
# Simplified from the linter
bold_only = re.match(r"^\*\*([^*]+)\*\*:?$", line)
if bold_only and label not in TEMPLATE_FIELD_LABELS:
    add(line_number, "bold-as-heading", "error", line,
        "a bold line standing alone; use a real ### or #### heading")
```

**The draft, before and after.**

```markdown
<!-- Before: flagged twice -->
**Run these quick checks**

**Can you make it out clearly?**
Zoom in. If it's blurry at 100%, it will look worse once it's on the page.
```

```markdown
<!-- After: both sections appear in the lesson's navigation -->
### Run these quick checks

#### Can you make it out clearly?
Zoom in. If it's blurry at 100%, it will look worse once it's on the page.
```

<figure class="case-figure">
  <img src="/images/ai-content-pipelines/rule-to-check.svg" alt="Three panels. Panel one, the rule: a bold line standing alone is never a heading. Panel two, the check: a linter finding that reads error, bold-as-heading, use a real heading. Panel three, the result: the same lesson before and after, with two new entries in the lesson navigation after the fix.">
  <figcaption>One rule from the style guide, the check that enforces it, and the fix it produces. This defect appeared in 6 of 9 courses before the check existed.</figcaption>
</figure>

The linter now checks for:

- Em dashes and bold lines used as headings
- UI verbs outside our approved list
- Numbered lists longer than five steps and sentences over 25 words
- Roadmap timing language and leftover internal notes
- Legacy brand names and links
- Image placeholders that don't match the asset list

It runs before any reviewer reads a word. Its report is a list of candidates, and a reviewer still confirms each one in context. It runs again when drafts come back from shared review in Google Docs. Anything new in that second report is import damage, and it gets fixed before QA.

### Put the gates where rework is cheap

The pipeline stops after every step and waits for a person. Three gates sit in front of drafting:

- **Intake checklist.** Which priority the course serves, launch timing, dependencies, and overlap with existing courses. "None yet" is an answer. A blank stops the pipeline.
- **Outline approval.** Drafting can't start without it. I tell teammates this review matters most. Reshaping a plan takes minutes, and reshaping finished drafts takes days.
- **Rigor check.** A separate agent reads the approved plan the way a skeptical reviewer would. Can we observe each objective? Is each example real? Does a later lesson lean on something no earlier lesson set up? It returns pass, pass with conditions, or send back to outline.

The rigor check exists for the one row in the table that no script can catch. The [Academy case study](/projects/academy-redesign) shows it at work on a single course.

### What the gates are for

In July, a revision to a published two-lesson course skipped research, outline, and the rigor check. New sections were drafted from an internal planning note as if it were product documentation.

QA stopped it in the first round:

- Both lessons failed. Fifteen of sixteen grades fell below the passing bar.
- The accuracy reviewer returned eight automatic failures. One sentence told learners there was nothing left to set up. The planning note it came from said more work remained.
- Reviewers proposed about 45 fixes. The chair applied three and held the rest, because line edits to copy that may be deleted are wasted work.
- The loop paused. A second round against the same missing inputs would have produced the same report.

The course went back to intake, was rebuilt from research, and shipped. The same round showed two things the linter couldn't see, including images that existed only in the formatted package. Both went on the list for the next round of rule proposals.

### Cut the review down

QA began as a council of specialist reviewers. Each read every lesson through one lens and graded it A to F: voice, teaching quality, accuracy, consistency, links, images, prose, and AI-writing patterns. A chair merged their notes into one report. A lesson passed when every grade was B or better.

The council was thorough and slow. A course took three or four rounds, and I told teammates to budget for that.

It was also more review than the work needed. The council went over the same lessons several times without improving them much, and it got caught on small details.

I cut it twice. A review of 25 QA rounds showed two specialists auditing the same thing in 7 of the 16 rounds they shared, so I merged them. Then, for the version the team installs, I kept the two review jobs that improved the content most: one accuracy reviewer and one editor. The linter runs ahead of them. They produce one fix list. Safe fixes are applied, judgment calls come to the author, and review ends after two rounds.

### Governed the rules

After review, a lessons-learned step looks for fixes that kept coming up and proposes new rules. It never applies them. The course's author approves or rejects each one, and the reason is logged either way.

The registry now holds 32 approved rules and 2 rejected proposals. Each approved row points to the file where the rule lives. Rejected proposals stay on record, so the same idea doesn't come back without new evidence. Both rejections had the same reason: the rule fit one course's conventions and wouldn't hold for the next.

### Packaged it for the team

The workflow started as shared files, and each person's copy could drift from the current one. I rebuilt it as two plugins: one for Academy courses in Skilljar, and one for internal training and sales enablement in Highspot.

Each teammate keeps house rules in their own folder, and those apply right away. Rules worth sharing come to me, and I merge them into the next release. Updates never touch a teammate's rules or courses.

### Built the same pattern for in-app guides

The in-app pipeline started in the spring as a drafter. It pulled guide requests from our backlog, wrote a brief and copy in brand voice, and built a matching frame in Figma. It never published, and it never edited the backlog.

By October it had five stages with the same shape as the course pipeline:

1. Read three Slack channels and the backlog, and rank what deserves an in-app guide
2. Wait for a person to approve each opportunity
3. Draft the brief and copy
4. Build the Figma frame
5. Review performance after launch

Three rules carry most of the judgment:

- **Pick the smallest useful fix.** If an article, a course, or a product change would solve the confusion better, the pipeline routes it there.
- **A draft isn't a launch.** A guide stays "unverified" until someone tests delivery and records the date.
- **Every review ends in a decision.** Improve, extend, scale, or retire.

One first review covered a Home page card two weeks after launch. It had reached about 9,400 admins and drawn 36 clicks (0.38%). The review recommended retiring the card and keeping the tooltip placed where admins decide to build a campaign. The card was retired that month, and its slot went to a partner webinar.

It also said what it couldn't show. A low click rate doesn't mean admins weren't adopting the feature, and adoption hadn't been measured yet.

### Listened before building

A third agent recommends what goes into intake. Each week it reads the channel where our support team asks content questions, plus support tickets when access allows. It clusters the questions into themes, ties each one to a company priority, and recommends an edit or a new course. It only reads. Every recommendation cites its evidence, and a monthly roll-up merges the weeks.

It also audits freshness. It lists every help article our live courses cite and checks whether each one changed after the course shipped.

- In September, three weekly reports scanned 101 messages and read 57 threads in full. They kept 46 questions across 22 themes.
- In one November audit, 12 of the 28 help articles cited by live courses had changed since their course shipped. None were dead links.

A changed article is a lead to check. It doesn't prove the course is wrong, and the report says so.

The ticket half is the weaker one. In September and early November it didn't run, and each report said so at the top. A report also fixes nothing on its own. One small link fix sat in the weekly list for more than two months.

## Results

- Course turnaround dropped from **six or more weeks to three weeks or fewer**, about twice as fast.
- At peak, **four contributors** were producing courses through the same pipeline, and I edited and published what they drafted.
- We shipped **25 self-paced courses** in the first half of 2026.
- The in-app pipeline has produced **120+ guide drafts** since April 2026. That number counts drafts. Each guide's live status is tracked separately.
- Reviews moved from formatting to accuracy, voice, and teaching quality.

## What I learned

AI drafting is only as reliable as the standards it's held to. Making those standards explicit and testable did more for quality than better prompts did.

The slowest steps earned their time. Every expensive rewrite this workflow has seen traces back to an outline someone waved through.
