/*
 * Spaced review, generated from misses.md ONLY. Regenerate whenever misses.md changes
 * (Claude does this; the nightly scheduled task does it too).
 * One item per line under "## Misses". `line` is the misses.md line it came from.
 * Questions are reworded from the original so they can't be answered from memory of the options.
 */
window.REVIEW = {
  generated: '2026-12-15',
  items: [
    { from: 'L1', missedOn: '2026-12-14', line: 'L1 | quiz Q4 (temporary credential values)',
      q: 'What three values make up a set of temporary security credentials?',
      model: 'An access key ID (starting with ASIA), a secret access key, and a session token. All three are needed to sign requests.',
      points: [
        { p: 'Access key ID', why: 'It identifies which credential is signing the request.' },
        { p: 'Secret access key', why: 'It produces the request signature.' },
        { p: 'Session token', why: 'It marks the credentials as temporary. Leave it out and every call fails with an invalid-token error.' } ] },
    { from: 'L1', missedOn: '2026-12-14', line: 'L1 | quiz Q5 (role chaining)',
      q: 'Code that already runs with role credentials calls AssumeRole on a second role. What is the longest session it can get, and what happens if it asks for more?',
      model: 'This is role chaining, so the session is capped at 1 hour. Asking for more (DurationSeconds above 3600) makes the call fail. It is not shortened.',
      points: [
        { p: 'Maximum 1 hour', why: 'The role-chaining cap applies even if the target role allows 12 hours.' },
        { p: 'Asking for more fails rather than being shortened', why: 'A classic distractor is "succeeds but capped at 1 hour". AWS rejects the call.' },
        { p: 'It counts as chaining because the caller already uses role credentials (Lambda, EC2, ECS)', why: 'You must recognise chaining when the question never uses the word "chaining".' } ] },
    { from: 'L1', missedOn: '2026-12-14', line: 'L1 | quiz Q3 (ECS task role vs execution role)',
      q: 'An ECS task pulls its image without problems, but the app\'s S3 calls get AccessDenied. Which role is missing the permission, and what is the other ECS role for?',
      model: 'The task role, which provides the credentials your container code uses, is missing S3 permissions. The task execution role is used by the ECS agent to pull the image from ECR and send logs.',
      points: [
        { p: 'Task role holds the application\'s permissions', why: 'Your code\'s SDK calls use the task role.' },
        { p: 'Execution role is for the ECS agent: image pull and logs', why: 'That explains why the image pull works while the app fails.' } ] },
    { from: 'L1', missedOn: '2026-12-14', line: 'L1 | quiz Q6 (GetCallerIdentity under deny)',
      q: 'Which STS call still works under an explicit deny, and why is it the first thing to run when debugging credentials?',
      model: 'sts get-caller-identity (GetCallerIdentity). It needs no permissions and works even when explicitly denied, and it shows which account and ARN the provider chain actually picked.',
      points: [
        { p: 'GetCallerIdentity / sts get-caller-identity', why: 'It is the named exception to "explicit deny always wins".' },
        { p: 'It shows which identity or credentials are really in use', why: 'Most credential bugs come from the chain picking credentials you didn\'t expect.' } ] }
  ]
};
