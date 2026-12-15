# Teaching notes

## Learner preferences
- Wants: a roadmap, a step-by-step walk through AWS, a quiz at the end of **every** lesson, and full mock exams in the Udemy format (65 questions, timed, explanations for every option).
- Communication: strict, direct, professional. No sugarcoating; say plainly when an answer is wrong.
- Labs welcome in own AWS account. Always include a cleanup step and a cost note.

## How I want lessons built

- Split every lesson into 3 or 4 short sections. Before each section, give me 2 or 3 questions that the section answers.
- End each section with a closed-book recall checkpoint: I answer those questions in writing from memory before moving on. Show me what I missed and why.
- If I stop asking questions or rush partway through, treat it as a signal to run a recall checkpoint, not to push ahead or suggest a break.
- For hands-on topics, end the lesson with a "build from memory" lab: I do the task in the AWS console or CLI without the guide open, then grade myself against a checklist.
- Ask me to explain why each step exists in my own words, not just to repeat the steps.
- Record every missed quiz or checkpoint question in the learning records, and bring it back two days later without hints before starting new material.
- In quiz questions, highlight the qualifier (for example "least operational overhead" or "most cost-effective") only during review, not in the question itself, so I practice spotting it.

### How these rules are implemented (from Lesson 2 on)
- Lesson order: **Spaced review** (written, no options, no hints: misses from about 2 days earlier) → 3–4 sections, each opening with "This section answers" questions and ending with a **closed-book checkpoint** → quiz → **build-from-memory lab** (if hands-on) → **Log your results** box.
- Components: `assets/lesson.js` provides `Checkpoint`, `BuildLab`, `WhyPrompt` and `Summary`; `assets/quiz.js` provides the quiz.
  - A checkpoint hides its section while you answer and locks the next section until you submit. You then tick which key points your answer covered, and every missed point shows why it matters.
  - A checkpoint started less than ~90 s after its section opened shows a "you moved fast" note. It does not suggest a break or skip the checkpoint.
  - Guided lab steps carry "Why does this step exist?" boxes. The build-from-memory lab hides the whole lesson while you work and grades both the steps and your explanations of why.
- Quiz stems write qualifiers in plain lowercase, with no caps or bold. Each question's `qualifier` field is highlighted only after answering, in lessons and in mock exam review.
- The "Log your results" box writes one line for PROGRESS.md listing every missed checkpoint point, quiz question and lab step. Each logged line becomes a learning record, and those misses open the lesson written two days later.
- In chat: if the learner rushes or goes quiet, run a short written recall checkpoint on the current section before moving on.

### Hands-on challenges (learner request, 2026-12-15)
- The learner wants practical, low-reading retention work as a break from reading docs and concepts. Format: `challenges/NN-*.html`, built on the BuildLab component (`hide` not used).
  - A goal-only task of 10–15 minutes, done in their own account from memory. Allowed: `aws … help`.
  - Self-graded checklist of steps, each with a "why".
  - Reference solution shown only after grading, plus a results line to paste into PROGRESS.md.
- Every challenge interleaves 2 or more earlier lessons and deliberately hits logged misses. Suggested timing: 2 or more days after the lessons it draws on.
- Misses from challenges (`- C0n done …` lines) feed spaced reviews the same way lesson misses do.
- Add one new challenge per completed lesson.

## Retention experiment (does the new method help?)
- **Baseline:** Lesson 1, old format (read, then quiz). First attempt 4/8 = 50%.
- **Treatment:** Lesson 2 onward, new format.
- **Metric 1:** first-attempt quiz score.
- **Metric 2 (the one that matters):** a cold retest of the same lesson quiz **7 days later**, without re-reading. Log it as `- L<n> retest +7d, x/8`.
- **Comparison:** retention ratio = retest ÷ first attempt, and raw retest score, for L1 vs L2, L3, ….
- **Caveats:** a sample of one learner, topics differ in difficulty, and the L1 questions were partly re-asked in L2's spaced review, which gives L1 an advantage. Judge after 3 or more new-format lessons, not one.
- **Retest dates:** L1 on 2026-12-21, L2 seven days after its first attempt.

## Working notes
- Curriculum backbone: `reference/dva-c03-exam-guide.md` (official task statements, verbatim). Every lesson is tagged with skill IDs (for example 2.1.3).
- 8-week plan in `reference/roadmap.html`. Update lesson status there as lessons are built.
- Lesson quizzes use `assets/quiz.js` and mocks use `assets/exam.js`. Both use the same question schema.
- Mock exam 1 is written. Recommended timing: end of Week 4 as a midpoint check. It can also be taken now as a baseline (expect a low score).
- Mock exams 2 and 3 are still to be written, with fresh questions only and no reuse from mock 1.
- When the learner reports quiz or mock results, write a learning record for misconceptions and weak domains, and adjust the next lessons accordingly.
- Question-writing rule learned from Mock 1: check that the correct option isn't disproportionately the longest one. Mock 1 was 24/54 at first and is 7/54 after the fix. Run that check on every new question bank.
- 2026-12-14: Lesson 2 written after L1 = 4/8. It opens with 3 retrieval questions on session tokens, role chaining and the GetCallerIdentity exception, and adds an exam-trap callout on reading the question first (L1 Q3 misread). See LR-0002.
- 2026-12-15: The learner set new lesson-building rules (above). Lesson 2 was rebuilt in the new format and is the first treatment lesson of the retention experiment.
- 2026-12-15: Added hands-on challenges 1 (role chaining + GetCallerIdentity under deny) and 2 (bucket-policy-only access + identity-side explicit deny).
