# Teaching notes

## Learner preferences
- Wants: a roadmap, a step-by-step walk through AWS, a quiz at the end of **every** lesson, and full mock exams in the Udemy format (65 questions, timed, explanations for every option).
- Communication: strict, direct, professional. No sugarcoating; say plainly when an answer is wrong.
- Labs welcome in own AWS account. Always include a cleanup step and a cost note.

## How I want lessons built

- One concept per lesson: 10 minutes reading, 5 minutes testing. If a concept needs more, split it into two lessons.
- Never reuse a question. An idea can come back, but always with a new question.
- If I miss days, I open the next lesson. Nothing to catch up on.
- 15 minutes (one lesson) is the minimum on a busy day. On a good day I do as many lessons as I want. There is no daily target.
- At most one challenge a day. Challenges don't block the next lesson.
- Open each lesson with one question that the reading answers.
- After the reading, test me closed-book, including at least one answer written from memory. Show me what I missed and why.
- If I stop asking questions or rush partway through, treat it as a signal to run a recall checkpoint, not to push ahead or suggest a break.
- For hands-on topics, give me a "build from memory" lab as a separate challenge: I do the task in the AWS console or CLI without the guide open, then grade myself against a checklist.
- Ask me to explain why each step exists in my own words, not just to repeat the steps.
- Record every missed quiz or checkpoint question in `misses.md`, and bring the idea back at least two days later with a new question and no hints. It never holds up the next lesson.
- In quiz questions, highlight the qualifier (for example "least operational overhead" or "most cost-effective") only during review, not in the question itself, so I practice spotting it.

### How these rules are implemented (from 2026-12-27)
- **Daily page:** `aws-15-minutes/index.html`. Lesson order is `aws-15-minutes/plan.js` (159 concepts). Written lessons are in `aws-15-minutes/days.js` (days 1–20 so far).
- **Session order:** the next unfinished lesson, then as many more as the learner wants. A "day" in `aws-15-minutes/` is a lesson number, not a calendar day.
- **Keep at least 14 unread lessons written,** so a good day never runs out.
- **Pace check on 2027-01-17:** count the `D` lines in `misses.md` `## Done`. Around 65: mid-March holds. Around 45: April. 110 or more: end of January is possible but tight. Report the count and ask before changing `MISSION.md`.
- Spaced review (`review.html`) and challenges are optional extras and never a gate.
- **Lesson shape (15 min):** one question before reading (`ask`) → one concept (`read`) → one line to remember (`keep`) → sources (`src`) → 4 test questions: 1 written from memory, 3 single-choice, at least one of them a new question on an earlier idea (`from`; day 1 uses Lesson 1). Copy the format of the existing days.
- **Before adding a question,** check it against `days.js`, `lessons/`, `challenges/`, `mock-exams/` and `reviews/current.js`, including its git history. New wording alone is not enough: change the situation or what is asked.
- **Answers are saved in the browser only.** The repo copy uses localStorage, so Claude and the nightly task can't see them. `misses.md` is how they learn what was finished and missed.
- **Earlier lessons** (`lessons/`, L1, L2a, L2b) stay as they are for reference. They are no longer the template or the path.
- **Build-from-memory labs live in challenges,** at most one a day.
- **Components for earlier lessons, challenges and review:** `assets/lesson.js` provides `Checkpoint`, `WhyPrompt` and `BuildLab`; `assets/quiz.js` provides the quiz.
  - No section locking and no timer. The learner hides the section themselves; the checkpoint has an optional "Hide the section above" button that does nothing unless clicked.
  - Checkpoints keep self-ticked key points, and every missed point shows "Why it matters".
  - Checkpoints, quizzes (first full attempt, via the `lesson` option) and build labs print ready-made `misses.md` lines. Page label comes from `<body data-label="L2a">`. The daily page prints its own lines, labelled `D01`, `D02`, ….
  - Guided lab steps carry "Why does this step exist?" boxes.
- Quiz stems write qualifiers in plain lowercase, with no caps or bold. Each question's `qualifier` field is highlighted only after answering, in the earlier lessons and in mock exam review. The daily page has no qualifier highlighting yet.
- **Logging: one file, `misses.md`.**
  - `## Misses`: one line per miss, `- date | lesson | question`. Recalled in a review → delete the line. Missed again → change its date to today.
  - `## Done`: one line per finished lesson or challenge, `- date | D01` (or `L2a`, `C01`), even with zero misses. This is the only completion signal Claude and the nightly task use.
  - No results box, no PROGRESS.md.
- **Spaced review reads `misses.md` only.** `review.html` loads `reviews/current.js` (`window.REVIEW`), which Claude regenerates from `## Misses` whenever that section changes: one item per line, a new question on the same idea (never one used before), with a model answer and key points. A line is due 2 days after its date.
- **Learning records** are only for real changes in how the learner learns (method, format, pacing). Not for individual misses.
- In chat: if the learner rushes or goes quiet, run a short written recall checkpoint on the current section before moving on.

### Hands-on challenges
- Format: `challenges/NN-*.html`, built on BuildLab. A goal-only task of 10–20 minutes, done in their own account from memory. Allowed: `aws … help`.
  - Self-graded checklist of steps, each with a "why".
  - Reference solution shown only after grading. Missed steps print `misses.md` lines.
- Every challenge interleaves 2 or more earlier lessons and deliberately hits logged misses.
- At most one challenge a day. An unfinished challenge never blocks the next lesson.

## Retention practice
- **New questions on the same ideas** replace the 7-day retest of the same quiz. They come inside later lessons' tests, so there are no retest dates and nothing to catch up on. Misses go into `misses.md` like any other miss. No comparison metrics are kept.

## Working notes
- Curriculum backbone: `reference/dva-c03-exam-guide.md` (official task statements, verbatim). Every lesson is tagged with skill IDs (for example 2.1.3).
- `reference/roadmap.html` is the earlier 8-week plan. It still describes the old rules (30–40 min lessons, challenge first, 7-day retest). `aws-15-minutes/plan.js` is now the lesson order.
- Lesson quizzes use `assets/quiz.js` and mocks use `assets/exam.js`. Both use the same question schema.
- Mock exam 1 is written. Recommended timing: end of Week 4 as a midpoint check. It can also be taken now as a baseline (expect a low score).
- Mock exams 2 and 3 are still to be written, with fresh questions only and no reuse from mock 1.
- When the learner reports quiz or mock results, make sure the misses are in `misses.md`, and adjust the next lessons for weak domains. Write a learning record only if it changes how they learn.
- Question-writing rule learned from Mock 1: check that the correct option isn't disproportionately the longest one. Mock 1 was 24/54 at first and is 7/54 after the fix. Run that check on every new question bank.
- 2026-12-14: Lesson 2 written after L1 = 4/8. It opens with 3 retrieval questions on session tokens, role chaining and the GetCallerIdentity exception, and adds an exam-trap callout on reading the question first (L1 Q3 misread). See LR-0002.
- 2026-12-15: The learner set new lesson-building rules (above). Lesson 2 was rebuilt in the new format.
- 2026-12-15: Added hands-on challenges 1 (role chaining + GetCallerIdentity under deny) and 2 (bucket-policy-only access + identity-side explicit deny).
- 2026-12-15: The learner changed the setup: lessons capped at 30–40 min (Lesson 2 split into 2a and 2b), no locking or timer, one log file (`misses.md`), challenges as the main practice, and the retention experiment reduced to a 7-day cold retest with no metrics. L2's build lab became Challenge 3. Spaced review moved to `review.html`. See LR-0004.
- 2026-12-27: The learner switched to 15-minute lessons and added `aws-15-minutes/` (days 1–7 written, built around the 13 open misses). The rules above replace the 30–40 minute cap, challenge-first order and 7-day retest from LR-0004.
- 2026-12-27: The learner set a flexible pace (one lesson minimum, no daily target) and a mid-March 2027 exam target in `MISSION.md`. See LR-0005.
- 2026-12-27: The learner found the home page confusing. `index.html` now shows only the daily lesson; everything else sits in the closed "Later" section. Keep it that way: put new links inside "Later".
- 2026-12-27: Days 8–14 written (trust policies to Cognito tokens), 3 review items added for the D01 and D02 misses. Facts were first checked through search results, then against the AWS pages themselves once docs.aws.amazon.com was allowed. No new challenge: challenges 1–3 are not in Done yet.
- 2026-12-28: Days 15–20 written (identity pools to Lambda environment variables), 3 review items added for the D04 and D06 misses. AWS now documents a 30-minute maximum Lambda timeout; older material says 15 minutes, and Day 19 says so. No new challenge: challenges 1–3 are not in Done yet.
