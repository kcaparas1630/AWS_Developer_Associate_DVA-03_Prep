/*
 * Spaced review, generated from misses.md ONLY. Regenerate whenever misses.md changes
 * (Claude does this; the nightly scheduled task does it too).
 * One item per line under "## Misses". `line` is the misses.md line it came from.
 * Questions are reworded from the original so they can't be answered from memory of the options.
 */
window.REVIEW = {
  generated: '2026-12-28',
  items: [
    { from: 'L1', missedOn: '2026-12-14', line: 'L1 | quiz Q3 (ECS task role vs execution role)',
      q: 'An ECS task pulls its image without problems, but the app\'s S3 calls get AccessDenied. Which role is missing the permission, and what is the other ECS role for?',
      model: 'The task role, which provides the credentials your container code uses, is missing S3 permissions. The task execution role is used by the ECS agent to pull the image from ECR and send logs.',
      points: [
        { p: 'Task role holds the application\'s permissions', why: 'Your code\'s SDK calls use the task role.' },
        { p: 'Execution role is for the ECS agent: image pull and logs', why: 'That explains why the image pull works while the app fails.' } ] },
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
    { from: 'L1', missedOn: '2026-12-14', line: 'L1 | quiz Q6 (GetCallerIdentity under deny)',
      q: 'Which STS call still works under an explicit deny, and why is it the first thing to run when debugging credentials?',
      model: 'sts get-caller-identity (GetCallerIdentity). It needs no permissions and works even when explicitly denied, and it shows which account and ARN the provider chain actually picked.',
      points: [
        { p: 'GetCallerIdentity / sts get-caller-identity', why: 'It is the named exception to "explicit deny always wins".' },
        { p: 'It shows which identity or credentials are really in use', why: 'Most credential bugs come from the chain picking credentials you didn\'t expect.' } ] },
    { from: 'L2a', missedOn: '2026-12-15', line: 'L2a | checkpoint: resource-based vs identity-based',
      q: 'You are shown a policy JSON with no context. What single element tells you it is resource-based, and which services\' policies are resource-based? Name at least two.',
      model: 'A resource-based policy is attached to the resource and has a Principal element naming who is allowed. Examples: S3 bucket policy, Lambda function policy, role trust policy, KMS key policy, SQS queue policy.',
      points: [
        { p: 'The Principal element marks a resource-based policy', why: 'This is the quickest test when a question shows policy JSON.' },
        { p: 'Two correct examples (bucket, function, trust, key, queue policy)', why: 'The exam expects you to know which services have resource policies.' } ] },
    { from: 'L2a', missedOn: '2026-12-15', line: 'L2a | checkpoint: policy types that only restrict',
      q: 'Name the three policy types that can cap what an identity is able to do but can never give it a permission on their own.',
      model: 'Permissions boundaries, session policies, and service control policies (SCPs).',
      points: [
        { p: 'Permissions boundary', why: 'It is often a distractor in "how do you grant access" questions.' },
        { p: 'Session policy', why: 'It can only narrow an assumed-role session.' },
        { p: 'SCP', why: 'It limits whole accounts in an organization.' } ] },
    { from: 'L2a', missedOn: '2026-12-15', line: 'L2a | checkpoint: one Allow vs Allow on both sides',
      q: 'A bucket policy names a role and allows s3:GetObject. The role has no S3 permissions in its own policies. When does the read succeed and when does it fail?',
      model: 'If the role and bucket are in the same account, it succeeds: one Allow from either the identity or the resource policy is enough (union). If they are in different accounts, it fails: cross-account access needs an Allow in the caller\'s identity policy and in the resource policy.',
      points: [
        { p: 'Same account: either policy is enough (union)', why: 'A bucket policy alone can grant a same-account role access.' },
        { p: 'Cross-account: both identity and resource policy needed', why: 'This is the fix for "the bucket policy allows it but it still fails".' } ] },
    { from: 'L2a', missedOn: '2026-12-15', line: 'L2a | quiz l2a-q3 (which is resource-based)',
      q: 'Is a role\'s trust policy identity-based or resource-based? What about a Lambda execution role\'s permissions policy, a permissions boundary and a session policy?',
      model: 'The trust policy is resource-based: it is attached to the role (the resource) and names a Principal. The execution role\'s permissions policy is identity-based. A boundary and a session policy are neither grant type; they only restrict, and they have no Principal.',
      points: [
        { p: 'Trust policy = resource-based (the role is the resource, it has a Principal)', why: 'This was the correct answer you missed.' },
        { p: 'Execution role permissions policy = identity-based', why: 'It is attached to an identity and has no Principal.' },
        { p: 'Boundary and session policy only restrict', why: 'They are distractors, not resource-based policies.' } ] },
    { from: 'L2a', missedOn: '2026-12-15', line: 'L2a | quiz l2a-q4 (AdministratorAccess + boundary)',
      q: 'A role has AdministratorAccess and a permissions boundary that allows only S3 and DynamoDB. It calls lambda:InvokeFunction. What happens, and what rule decides it?',
      model: 'It is denied. With a boundary, effective permissions are the intersection of the identity policies and the boundary. Lambda is outside the boundary. The boundary filters; it does not replace the identity policy.',
      points: [
        { p: 'Denied', why: 'AdministratorAccess does not override a boundary.' },
        { p: 'Effective permissions = intersection of identity policy and boundary', why: 'Saying "intersection" is the reasoning the exam is testing.' },
        { p: 'Boundaries apply to every service, not only IAM', why: 'That was one of the distractors.' } ] },
    { from: 'C01', missedOn: '2026-12-15', line: 'C01 | predict the direct 2-hour assume',
      q: 'From CloudShell you call AssumeRole on a role whose maximum session is 2 hours, asking for 2 hours. When does this succeed, when does it fail, and what do you run first to know which case you are in?',
      model: 'Run aws sts get-caller-identity. If your ARN is an IAM user (arn:aws:iam::…:user/…), the 2-hour assume succeeds. If it contains assumed-role (for example IAM Identity Center or another role session), you already hold role credentials, so this is role chaining and asking for more than 1 hour fails.',
      points: [
        { p: 'Check your own ARN with get-caller-identity first', why: 'An "assumed-role" ARN means any AssumeRole from it is chaining.' },
        { p: 'IAM user caller: succeeds up to the role\'s max session', why: 'Chaining only applies when the caller already holds role credentials.' },
        { p: 'Role session caller: fails above 1 hour', why: 'The chaining cap rejects the call instead of shortening it.' } ] },
    { from: 'C01', missedOn: '2026-12-15', line: 'C01 | export all three credential values',
      q: 'After an AssumeRole call in the CLI, which environment variables must you set to act as the role, and which call proves it worked even if that role denies it?',
      model: 'AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY and AWS_SESSION_TOKEN, taken from the Credentials block of the response. Then aws sts get-caller-identity shows the assumed-role ARN; it works even under an explicit Deny on sts:GetCallerIdentity.',
      points: [
        { p: 'All three: access key ID, secret access key, session token', why: 'Forgetting AWS_SESSION_TOKEN makes every call fail with an invalid-token error.' },
        { p: 'get-caller-identity confirms the assumed-role ARN', why: 'It is the check that you are actually using the new credentials.' },
        { p: 'It still works under an explicit deny', why: 'This is the GetCallerIdentity exception from Lesson 1.' } ] },
    { from: 'C01', missedOn: '2026-12-15', line: 'C01 | hop → target: 2 h fails, 1 h succeeds',
      q: 'While acting as role "hop", you assume role "target" (max session 2 hours). What happens with --duration-seconds 7200, and with 3600? Why?',
      model: '7200 fails and 3600 succeeds. Assuming a role from role credentials is role chaining, which is capped at 1 hour regardless of the target role\'s maximum session duration.',
      points: [
        { p: '7200 fails with an error', why: 'The call is rejected, not shortened.' },
        { p: '3600 succeeds', why: '1 hour is the chaining limit.' },
        { p: 'Reason: role chaining cap, not the target\'s max session', why: 'The target allowed 2 hours, which isolates chaining as the cause.' } ] },
    { from: 'C01', missedOn: '2026-12-15', line: 'C01 | cleanup: unset, inline policies, roles',
      q: 'You finished a lab that created two roles with inline policies and exported temporary credentials in your shell. List the cleanup steps in order and say why the order matters.',
      model: '1) unset AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN to return to your own identity. 2) aws iam delete-role-policy for each inline policy. 3) aws iam delete-role for each role. A role with policies still attached cannot be deleted (DeleteConflict), and you need your own identity back to have permission to delete anything.',
      points: [
        { p: 'Unset the three variables first', why: 'Otherwise you are still acting as the lab role, which lacks IAM permissions.' },
        { p: 'Delete inline policies before the roles', why: 'DeleteRole fails while policies are still attached.' },
        { p: 'Then delete both roles', why: 'Leftover roles are unused access that someone could assume.' } ] },
    { from: 'D01', missedOn: '2026-12-26', line: 'D01 | leftover keys in the container environment vs task role',
      q: 'An ECS task was using old keys from its environment variables. You remove both variables and deploy the task again, with no code change. Where do the credentials come from now, and why did the task role not win before?',
      model: 'From the task role: ECS offers its credentials to the container, and the SDK reaches them once nothing earlier in the chain has any. Before, the SDK looked at environment variables first and stopped at the first credentials it found, so it never got to the task role.',
      points: [
        { p: 'Now the task role is used', why: 'With no keys in code, variables or files, the container credentials are next in line.' },
        { p: 'Environment variables are checked before the container credentials', why: 'The order of the chain decides, not which credentials are better or newer.' },
        { p: 'The SDK stops at the first credentials it finds', why: 'It does not compare sets and it gives no warning, so old keys win silently.' } ] },
    { from: 'D02', missedOn: '2026-12-26', line: 'D02 | Deny sts:* with GetCallerIdentity and AssumeRole',
      q: 'A security team does not want contractors to see the account number, so it denies sts:GetCallerIdentity for them. Someone suggests denying all of sts:* to be safe. What does each version really stop?',
      model: 'The first version stops nothing: GetCallerIdentity needs no permission and works even under an explicit deny. The second still does not hide the account number, but it does block other STS calls such as AssumeRole, so contractors can no longer switch roles.',
      points: [
        { p: 'Denying GetCallerIdentity has no effect', why: 'It is the one exception to "an explicit deny always wins".' },
        { p: 'Denying sts:* does block AssumeRole', why: 'The exception covers one call, not the whole service.' } ] },
    { from: 'D02', missedOn: '2026-12-26', line: 'D02 | reading an assumed-role ARN to find the missing permission',
      q: 'Two workers log these identities: assumed-role/billing-job/worker-3 and assumed-role/billing-job/worker-9. Both are denied when they read a queue. A colleague wants to attach a policy to worker-3 as a test. What is wrong with that plan, and what do you do?',
      model: 'worker-3 is only a session name, so there is nothing to attach a policy to. Both workers use the role billing-job. Add the SQS permission to that role, and both sessions get it.',
      points: [
        { p: 'worker-3 is a session name, not an identity with policies', why: 'The last part of an assumed-role ARN is a label chosen when the role was assumed.' },
        { p: 'The role is billing-job, and the permission goes there', why: 'The name right after assumed-role is always the role.' },
        { p: 'The change applies to both workers', why: 'Every session of a role has the permissions of that role.' } ] },
    { from: 'D04', missedOn: '2026-12-27', line: 'D04 | task role assumes a cross-account role for 3 hours',
      q: 'On a laptop, with an IAM user\'s keys, a script assumes a partner\'s role for 3 hours and works. The same script in an ECS task fails at AssumeRole. The partner\'s role trusts both callers and was not changed. Why does only the task fail, and what do you change in the script?',
      model: 'The IAM user is not a role, so the role\'s own maximum session counts and 3 hours is fine. In the task, the script already runs with the task role. Role to role is chaining, with a limit of 1 hour, and asking for more is an error. Ask for 1 hour at most, and assume the role again before it ends.',
      points: [
        { p: 'The IAM user is not chaining, so the role\'s maximum counts', why: 'The caller decides which limit applies, not the script and not the partner.' },
        { p: 'The task already uses a role, so this is chaining: 1 hour at most', why: 'Code in ECS, Lambda or EC2 with a role always chains when it assumes another role.' },
        { p: 'Ask for 1 hour or less, and assume the role again for longer work', why: 'AWS refuses a longer request. Raising the maximum on the partner\'s role does not help.' } ] },
    { from: 'D06', missedOn: '2026-12-27', line: 'D06 | cross-account SQS send: queue policy missing',
      q: 'Your team owns an SQS queue. A partner wants its app, which runs as a role in the partner\'s own AWS account, to send messages to it. Write down what your team must set up and what the partner must set up. Which part could you leave out if the app ran in your account?',
      model: 'Your team adds a queue policy that names the partner\'s role as Principal and allows sqs:SendMessage. The partner adds an identity-based policy to its role that allows sqs:SendMessage on your queue. In one account, one of the two would be enough.',
      points: [
        { p: 'You: a queue policy with the partner\'s role as Principal', why: 'Only the owner of the queue can let another account in. This was the missing half in the question you missed.' },
        { p: 'Partner: an Allow for sqs:SendMessage on its own role', why: 'Your policy cannot decide what the partner\'s roles may do.' },
        { p: 'Same account: one of the two is enough', why: 'Two Allows are needed only when two accounts are involved.' } ] },
    { from: 'D06', missedOn: '2026-12-27', line: 'D06 | which policy contains a Principal',
      q: 'A colleague writes a policy to let the IAM group "support" read a bucket. The statement has a Principal with the ARN of the group. AWS refuses it on the group, and it also refuses it as a bucket policy. Explain both errors and give a version that works.',
      model: 'On the group, the policy is identity-based, and such a policy may not have a Principal. In the bucket policy a Principal is required, but a group cannot be one. The simple fix: remove the Principal and attach the policy to the group.',
      points: [
        { p: 'Attached to a group = identity-based, so no Principal is allowed', why: 'The group\'s users are the "who" already.' },
        { p: 'A bucket policy needs a Principal, but a group cannot be a principal', why: 'Users, roles, accounts and services can be named there. A group is only a way to give permissions to users.' },
        { p: 'Fix: drop the Principal and attach the policy to the group', why: 'In the same account, one Allow on the identity side is enough.' } ] }
  ]
};
