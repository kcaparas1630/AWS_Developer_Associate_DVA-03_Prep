# Lesson 1 quiz: 4/8. Temporary-credential parts and role chaining are not yet known

First attempt at the Lesson 1 quiz scored 50%. Misses:
- **Q4**: picked "console password" as part of temporary credentials. The learner doesn't yet know that temporary credentials are three parts (access key ID, secret access key, **session token**).
- **Q5**: didn't know that role chaining is capped at 1 hour and that asking for more fails.
- **Q6**: reasoned that "an explicit deny always wins", so GetCallerIdentity would be denied. That general rule is correct; GetCallerIdentity is the documented exception. This is a good sign: they already have the core rule of policy evaluation.
- **Q3**: misread the stem (task role vs execution role). The learner says they know the answer. Treat this as a reading-discipline issue, not a knowledge gap.

**Implications:** Lesson 2 opens with retrieval questions on session tokens, role chaining and the GetCallerIdentity exception, written in new wording so they can't be answered from memory of the original questions. Explicit-deny evaluation can move quickly, since the intuition is already there. Keep reminding them to identify what the question asks before reading the options. Retest Lesson 1 Q3–Q6 concepts again around Week 3.
