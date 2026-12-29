---
title: Designing an Academy people finish
summary: I reorganized the GoFundMe Pro Academy around user tasks, kept courses and videos short, and changed how we measured success. Short courses are completed about twice as often as long ones, task videos hold viewers for half their runtime or more, and Academy sessions rose about a third in 2026.
tags:
  - Curriculum Design
  - Information Architecture
  - Video Production
  - Learning Measurement
role: Senior Content Designer; Academy editor, publisher, and video producer
platform: Skilljar, Wistia, Figma
timeline: "2026"
order: 8
featured: false
home: false
cardTitle: "Online courses people finish"
thumb: /images/academy-redesign/academy-home.webp
teaser: Short courses finish ~2x as often; task videos hold viewers for half or more of their runtime.
tracks: ["learning"]
skills:
  - curriculum
  - lms
  - video
  - information-architecture
  - measurement
results:
  - value: ~2x
    label: completion for 2–3 lesson courses vs. 7+ lessons
  - value: 50–80%
    label: of each task how-to video watched, on average
  - value: +~33%
    label: Academy sessions in 2026 vs. the prior period
links:
  - label: Academy home
    url: https://proacademy.gofundme.com/
    source: Academy
  - label: Video library
    url: https://proacademy.gofundme.com/page/videos
    source: Academy
  - label: Campaign URL builder
    url: https://proacademy.gofundme.com/campaign-url-builder/2366815
    source: Academy
  - label: Saved templates video
    url: https://classy.wistia.com/s/s0y74y53iuc6mck
    source: Wistia
eyebrow: "Learning platform · Nonprofit admins"
context: |
  The Academy was organized by internal product area, so users had to know which product to look under before they could find help. Courses often ran long, and we measured success by enrollments and completions instead of whether users succeeded in the product.

  I run the Academy's front end, and I edited and published every course released in 2026, including those drafted by the wider team. I also helped script, film, and edit every product video other than our live trainings.
outcome: "Academy sessions rose about a third in 2026"
tile:
  color: rose
  device: browser
  stat: "~33% more Academy sessions"
---

<figure class="case-figure">
  <img src="/images/academy-redesign/academy-home.webp" width="1905" height="990" alt="Academy home page showing courses grouped by user task: giving season, get started, donation forms, marketing, integrations, peer-to-peer, and events">
  <figcaption>Users start from the job they need to do, not the product they'd have to know to look under.</figcaption>
</figure>

## What I did

- **Reorganized the Academy around user tasks:** a home page that starts from what users want to do, a filterable library, and reusable components I built myself.
- **Kept learning short and task-sized.** In the first half of 2026, we shipped 25 self-paced courses, plus a campaign URL builder with print-ready QR codes that became the Academy's third most-visited page in 2026.
- **Made video something the whole team could contribute to:** short how-tos, recording guidelines so the support team can add footage, and a library mapped to the SEO team's target keywords for a YouTube launch.
- **Changed how we read the data.** Open-access courses don't create enrollments, so I combined LMS data with page views to see real use, and compared it with product data where we had it.

<figure class="case-figure">
  <img src="/images/academy-redesign/qr-code-course.webp" width="1876" height="1726" alt="Academy lesson titled Turn your campaign URL into a QR code, with an On this page outline (Overview, Why use a QR code, Create your QR code, Place it on your mailer, Put it into practice), three numbered steps, a video for copying the campaign URL, and a coach's tip about building a separate QR code for each version of a mailer.">
  <figcaption>A course for direct mailers: one task per step, with a coach's tip for tracking each version of an appeal.</figcaption>
</figure>

### Inside one course

*Track where your donations come from* teaches users to tag campaign links with UTM parameters and trace each donation back to where it came from. It was written for the feature's August 2026 release, and I oversaw it from intake through review.

**Start from what learners will do.** The outline set four measurable outcomes before any drafting. Learners will be able to:

1. Match each UTM parameter to the question it answers, and name the three to start with.
2. Build a tagged link with the URL builder, following naming rules they can reuse.
3. Add the UTM columns to their Transaction History report and trace a donation to its source.
4. Name the two reasons a UTM column can be blank, and what you can use instead.

**Check the plan before writing it.** A rigor check between outline and draft caught three problems while they were still cheap to fix:

- A product claim sourced to a marketing blog instead of the product
- Examples that used dropdown values nobody had confirmed exist
- The report's name, written four different ways

**Cut to the size of the task.** The first draft had three lessons and about 3,100 words. The task itself is one sitting: expand a section, pick a source, fill in three fields, and copy the link. We cut it to a single lesson of about 1,400 words.

**Decide the words before the learner meets them.** "Campaign" means two things here: the fundraising page an organization builds, and the marketing effort that `utm_campaign` names. The lesson keeps "campaign" for the page and says "appeal" for the effort, with a callout where the two meet.

**Measure in the product.** Our Academy doesn't run quizzes. We judge a course by whether users complete the task in the product afterward, because that's the outcome the business needs.

Since launch, about 4,000 users have visited the course and URL builder, and more than 2,000 nonprofits have added tracking parameters to their links.

<figure class="case-figure">
  <img class="figure-natural" src="/images/academy-redesign/url-builder.webp" width="1400" height="1513" alt="Campaign URL builder titled Build a tracked link and QR code, with fields for the campaign link and source codes, expandable sections for pass-through and UTM parameters, a Create link button, a Copy link button, and a space where the QR code appears.">
  <figcaption>The URL builder the course teaches: add tracking, then copy the link or download a QR code for print.</figcaption>
</figure>

### Inside one video

My newest how-to, on saved templates and linked campaigns, shows how I work. The presenter's script ran about seven minutes. Instead of asking her to re-record, I built a paper edit from lines she had already recorded, planned 29 screen shots across three sessions, and cut it to 3:40.

<figure class="case-figure">
  <img src="/images/academy-redesign/video-process.svg" width="1200" height="400" alt="Process strip: a 7-minute script, proposed trims, a paper edit with no re-record, a 29-shot list, and a 3:40 final cut">
  <figcaption>A paper edit built from lines already recorded avoided a re-shoot and cut the runtime about in half.</figcaption>
</figure>

<figure class="case-figure">
  <video src="/videos/academy-redesign/saved-templates-hook.mp4" width="1280" height="720" poster="/videos/academy-redesign/poster-hook.webp" autoplay muted loop playsinline aria-label="Opening of the saved templates video: the presenter introduces saved templates, a change is made to the template, and it syncs to every linked campaign"></video>
  <figcaption>The first 15 seconds of the finished 3:40 how-to. <a href="https://classy.wistia.com/s/s0y74y53iuc6mck" target="_blank" rel="noopener">Watch the full video</a>.</figcaption>
</figure>

<!-- Screen-only alternative (no presenter on camera): swap the src and poster above for
/videos/academy-redesign/saved-templates-screen-only.mp4 and
/videos/academy-redesign/poster-screen.webp -->

## Results

| Evidence                                                                                                                            | What it shows                             |
| ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Courses with 2–3 lessons have a completion rate above 50%; 7+ lessons, about 28%                                                | Short courses finish about twice as often |
| A summer 2026 series of short Live Events courses has a 75% completion rate                                                    | The short format works in practice        |
| Quick how-to videos are watched about 50–80% through on average; our newest videos match instructional-video benchmarks (about 74%) | Task-first video holds attention          |
| How-tos made since spring trend higher than earlier ones                                                                            | The craft improved over the year          |

<figure class="case-figure">
  <img src="/images/academy-redesign/academy-completion-by-length.svg" width="1200" height="516" alt="Bar chart: completion by course length, highest for 2 to 3 lesson courses at about 56%">
  <figcaption>Completion drops as courses get longer, which is why new courses are cut to the size of the task.</figcaption>
</figure>

<figure class="case-figure">
  <img src="/images/academy-redesign/academy-video-watch.svg" width="1200" height="474" alt="Typical share watched by video type: task how-tos 50 to 80%, feature announcements 25 to 35%, webinar recordings 10 to 15%">
  <figcaption>Task how-tos hold viewers best; feature announcements have the most room to grow.</figcaption>
</figure>

## What I learned

The best learning experience is usually the smallest one that gets someone through their task, and the metric that matters usually lives in the product, not the learning platform.
