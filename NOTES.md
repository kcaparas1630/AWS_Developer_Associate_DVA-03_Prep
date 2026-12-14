# Teaching notes

## Learner preferences
- Wants: a roadmap, a step-by-step walk through AWS, a quiz at the end of **every** lesson, and full mock exams in the Udemy format (65 questions, timed, explanations for every option).
- Communication: strict, direct, professional. No sugarcoating; say plainly when an answer is wrong.
- Labs welcome in own AWS account. Always include a cleanup step and a cost note.

## Working notes
- Curriculum backbone: `reference/dva-c03-exam-guide.md` (official task statements, verbatim). Every lesson is tagged with skill IDs (for example 2.1.3).
- 8-week plan in `reference/roadmap.html`. Update lesson status there as lessons are built.
- Lesson quizzes use `assets/quiz.js` and mocks use `assets/exam.js`. Both use the same question schema.
- Mock exam 1 is written. Recommended timing: end of Week 4 as a midpoint check. It can also be taken now as a baseline (expect a low score).
- Mock exams 2 and 3 are still to be written, with fresh questions only and no reuse from mock 1.
- When the learner reports quiz or mock results, write a learning record for misconceptions and weak domains, and adjust the next lessons accordingly.
- Question-writing rule learned from Mock 1: check that the correct option isn't disproportionately the longest one. Mock 1 was 24/54 at first and is 7/54 after the fix. Run that check on every new question bank.
- 2026-12-14: Lesson 2 written after L1 = 4/8. It opens with 3 retrieval questions on session tokens, role chaining and the GetCallerIdentity exception, and adds an exam-trap callout on reading the question first (L1 Q3 misread). See LR-0002.
