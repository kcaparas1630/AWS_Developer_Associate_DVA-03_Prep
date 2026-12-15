# Teaching notes

## Learner preferences
- Wants: a roadmap, a step-by-step walk through AWS, a quiz at the end of **every** lesson, and full mock exams in the Udemy format (65 questions, timed, explanations for every option).
- Communication: strict, direct, professional. No sugarcoating; say plainly when an answer is wrong.
- Labs welcome in own AWS account. Always include a cleanup step and a cost note.

## How I want lessons built

- Cap every lesson at 30 to 40 minutes. If a topic needs more, split it into two lessons (e.g. 2a and 2b), each with its own quiz.
- Split every lesson into 3 or 4 short sections. Before each section, give me 2 or 3 questions that the section answers.
- End each section with a closed-book recall checkpoint: I answer those questions in writing from memory before moving on. Show me what I missed and why.
- If I stop asking questions or rush partway through, treat it as a signal to run a recall checkpoint, not to push ahead or suggest a break.
- For hands-on topics, end the lesson with a "build from memory" lab: I do the task in the AWS console or CLI without the guide open, then grade myself against a checklist.
- Ask me to explain why each step exists in my own words, not just to repeat the steps.
- Record every missed quiz or checkpoint question in `misses.md`, and bring it back two days later without hints before starting new material.
- In quiz questions, highlight the qualifier (for example "least operational overhead" or "most cost-effective") only during review, not in the question itself, so I practice spotting it.
- Challenges are the main practice. After every lesson, the next study session starts with a challenge, not a new lesson.

### How these rules are implemented (from 2026-12-15)
- **Session order:** spaced review (`review.html`) → a challenge if the last session was a lesson, otherwise the next lesson. Current path: L1 → L2a → C01 + C02 → L2b → C03 → L3 → challenge → …
- **Lesson shape (30–40 min):** "How this lesson works" note → 2–4 sections, each opening with "This section answers" questions and ending in a closed-book checkpoint → 6-question quiz → "When you finish". Templates: `lessons/0002a-*.html` (concepts) and `lessons/0002b-*.html` (traps + guided lab).
- **Build-from-memory labs live in challenges.** A lesson's guided lab is rebuilt from memory as the challenge that opens the next session (L2b's lab → Challenge 3). This keeps lessons within 40 minutes and still meets the build-from-memory rule.
- **Components:** `assets/lesson.js` provides `Checkpoint`, `WhyPrompt` and `BuildLab`; `assets/quiz.js` provides the quiz.
  - No section locking and no timer. The learner hides the section themselves; the checkpoint has an optional "Hide the section above" button that does nothing unless clicked.
  - Checkpoints keep self-ticked key points, and every missed point shows "Why it matters".
  - Checkpoints, quizzes (first full attempt, via the `lesson` option) and build labs print ready-made `misses.md` lines. Page label comes from `<body data-label="L2a">`.
  - Guided lab steps carry "Why does this step exist?" boxes.
- Quiz stems write qualifiers in plain lowercase, with no caps or bold. Each question's `qualifier` field is highlighted only after answering, in lessons and in mock exam review.
- **Logging: one file, `misses.md`.**
  - `## Misses`: one line per miss, `- date | lesson | question`. Recalled in a review → delete the line. Missed again → change its date to today.
  - `## Done`: one line per finished lesson or challenge, `- date | L2a`, even with zero misses. This is the only completion signal Claude and the nightly task use.
  - No results box, no PROGRESS.md.
- **Spaced review reads `misses.md` only.** `review.html` loads `reviews/current.js` (`window.REVIEW`), which Claude regenerates from `## Misses` whenever that section changes: one item per line, the question reworded so it can't be answered from memory of the options, with a model answer and key points. A line is due 2 days after its date.
- **Learning records** are only for real changes in how the learner learns (method, format, pacing). Not for individual misses.
- In chat: if the learner rushes or goes quiet, run a short written recall checkpoint on the current section before moving on.

### Hands-on challenges (main practice)
- Format: `challenges/NN-*.html`, built on BuildLab. A goal-only task of 10–20 minutes, done in their own account from memory. Allowed: `aws … help`.
  - Self-graded checklist of steps, each with a "why".
  - Reference solution shown only after grading. Missed steps print `misses.md` lines.
- Every challenge interleaves 2 or more earlier lessons and deliberately hits logged misses.
- One new challenge per completed lesson, written for the session right after it.

## Retention practice
- **7-day cold retest:** retake each lesson's quiz 7 days after the first attempt, without re-reading. It is practice only: misses go into `misses.md` like any other miss. No comparison metrics are kept.
- Retest dates: L1 on 2026-12-21; each later lesson 7 days after its first attempt.

## Working notes
- Curriculum backbone: `reference/dva-c03-exam-guide.md` (official task statements, verbatim). Every lesson is tagged with skill IDs (for example 2.1.3).
- 8-week plan in `reference/roadmap.html`. Update lesson status there as lessons are built.
- Lesson quizzes use `assets/quiz.js` and mocks use `assets/exam.js`. Both use the same question schema.
- Mock exam 1 is written. Recommended timing: end of Week 4 as a midpoint check. It can also be taken now as a baseline (expect a low score).
- Mock exams 2 and 3 are still to be written, with fresh questions only and no reuse from mock 1.
- When the learner reports quiz or mock results, make sure the misses are in `misses.md`, and adjust the next lessons for weak domains. Write a learning record only if it changes how they learn.
- Question-writing rule learned from Mock 1: check that the correct option isn't disproportionately the longest one. Mock 1 was 24/54 at first and is 7/54 after the fix. Run that check on every new question bank.
- 2026-12-14: Lesson 2 written after L1 = 4/8. It opens with 3 retrieval questions on session tokens, role chaining and the GetCallerIdentity exception, and adds an exam-trap callout on reading the question first (L1 Q3 misread). See LR-0002.
- 2026-12-15: The learner set new lesson-building rules (above). Lesson 2 was rebuilt in the new format.
- 2026-12-15: Added hands-on challenges 1 (role chaining + GetCallerIdentity under deny) and 2 (bucket-policy-only access + identity-side explicit deny).
- 2026-12-15: The learner changed the setup: lessons capped at 30–40 min (Lesson 2 split into 2a and 2b), no locking or timer, one log file (`misses.md`), challenges as the main practice, and the retention experiment reduced to a 7-day cold retest with no metrics. L2's build lab became Challenge 3. Spaced review moved to `review.html`. See LR-0004.
