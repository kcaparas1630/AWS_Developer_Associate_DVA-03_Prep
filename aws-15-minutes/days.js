// Written study days. Key = day number in plan.js.
// ask: question shown before reading. read: HTML. keep: the one line to remember. src: AWS pages it was checked against.
// test: 'write' = recall in own words, self-marked. 'pick' = one answer. from = earlier idea it brings back.
window.DAYS={
1:{
ask:`Your code assumes a role, copies the access key ID and the secret into a new S3 client, and every call is rejected. The role has the right permissions. What is missing?`,
read:`
<h2>Every AWS call is signed</h2>
<p>AWS does not accept a request because it came from your laptop or your server. It accepts it because it was signed with credentials that AWS knows. The CLI and the SDKs do the signing. You only decide which credentials they use.</p>
<p>There are two kinds, and they do not have the same number of parts.</p>
<table><thead><tr><th></th><th>Long-term</th><th>Temporary</th></tr></thead><tbody>
<tr><td>Belongs to</td><td>An IAM user</td><td>A session, usually of a role</td></tr>
<tr><td>Key ID starts with</td><td><code>AKIA</code></td><td><code>ASIA</code></td></tr>
<tr><td>Values</td><td>2</td><td>3</td></tr>
<tr><td>Expires</td><td>Not until you rotate or delete it</td><td>Yes, at a set time</td></tr></tbody></table>
<h2>What the third value does</h2>
<p>Temporary credentials come from AWS STS. This is what <code>aws sts assume-role</code> gives you back, shortened:</p>
<pre>"Credentials": {
  "AccessKeyId":     "ASIA...",
  "SecretAccessKey": "wJalr...",
  "SessionToken":    "IQoJb3...",
  "Expiration":      "2026-12-24T16:00:00Z"
}</pre>
<p>Four fields, but only three are credentials. <b>Expiration</b> tells you when they stop working. You never sign with it.</p>
<p>The <b>session token</b> is the part people forget. A temporary key pair means nothing to AWS without it. The token is how AWS checks that this key pair belongs to a real session that has not expired. So the rule is strict: with temporary credentials you must send all three.</p>
<h2>Where it breaks</h2>
<p>On Lambda, ECS or EC2 with a role, the SDK finds all three values for you. It breaks when you move credentials by hand. In code:</p>
<pre>const c = response.Credentials;
const s3 = new S3Client({
  credentials: {
    accessKeyId:     c.AccessKeyId,
    secretAccessKey: c.SecretAccessKey,
    sessionToken:    c.SessionToken   // forget this, all calls fail
  }
});</pre>
<p>In a terminal it is the same three, as environment variables:</p>
<pre>export AWS_ACCESS_KEY_ID=ASIA...
export AWS_SECRET_ACCESS_KEY=...
export AWS_SESSION_TOKEN=...</pre>
<p>When you finish, unset all three together. Until you do, you are still acting as that role.</p>
<details><summary>Stop and think: you see <code>AKIA</code> at the start of a key. How many values do you need?</summary><p>Two. <code>AKIA</code> is a long-term key, so there is no session and no session token.</p></details>
<h2>Back to the question</h2>
<p>The client got two values and needed three. Adding a permission to the role changes nothing, because AWS rejected the credentials before it looked at any permission. The fix is one line: pass the session token.</p>`,
keep:`Two values belong to a user. Three values belong to a session, and you must send all three.`,
src:[['AssumeRole, STS API Reference','https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRole.html'],['AWS access keys, SDK reference','https://docs.aws.amazon.com/sdkref/latest/guide/feature-static-credentials.html'],['GetAccessKeyInfo: AKIA and ASIA','https://docs.aws.amazon.com/STS/latest/APIReference/API_GetAccessKeyInfo.html']],
test:[
{k:'write',skill:'2.1.5',q:`Without looking: name the three values, and say what the third one is for.`,
 model:`Access key ID, secret access key and session token. The session token lets AWS check that the temporary key pair belongs to a valid session.`,
 points:['Access key ID','Secret access key','Session token','It proves the temporary keys are from a valid session']},
{k:'pick',skill:'2.1.7',q:`A deploy script runs <code>aws sts assume-role</code> and exports <code>AWS_ACCESS_KEY_ID</code> and <code>AWS_SECRET_ACCESS_KEY</code> from the answer. The next command, <code>aws s3 ls</code>, is rejected. The role is allowed to list buckets. What fixes it?`,
 o:['Attach AmazonS3ReadOnlyAccess to the role','Raise the maximum session duration of the role','Export AWS_SESSION_TOKEN from the same answer','Export the Expiration value next to the two keys'],a:2,
 why:['The role can already list buckets. Permission is not the problem.','The session is new. It has not run out of time.','Temporary keys need all three values, and this one was left out.','Expiration is information for you. AWS does not use it to check a signature.']},
{k:'pick',skill:'2.1.5',q:`A security scan finds one string in a log file: an access key ID that starts with <code>ASIA</code>. What does that tell you?`,
 o:['It is a long-term key of an IAM user','It came from AWS STS and belongs to a session','It is a key that KMS uses to encrypt data','It belongs to the root user of the account'],a:1,
 why:['Long-term keys start with AKIA.','ASIA marks temporary credentials created by STS.','KMS keys have a key ID or an ARN, not an access key ID.','Root access keys are long-term, so they also start with AKIA.']},
{k:'pick',skill:'2.1.3',from:'Lesson 1: the credential chain',q:`A container on ECS has a task role with the right permissions. Someone also left <code>AWS_ACCESS_KEY_ID</code> and <code>AWS_SECRET_ACCESS_KEY</code> in the container's environment after a test. Which credentials does the SDK use?`,
 o:['The task role, because ECS gives it to the container','The newest of the two sets of credentials','Neither, because two sets cause an error','The leftover keys in the environment variables'],a:3,
 why:['The task role comes later in the chain, so it is never reached.','The chain goes by place, not by age.','The SDK does not report a conflict. It takes the first set it finds.','Environment variables are checked before the credentials that ECS provides.']}
]},
2:{
ask:`Your command fails with AccessDenied. You open the policy, and it clearly allows the action. What do you check before you change anything?`,
read:`
<h2>Ask who you are first</h2>
<p>When a call is denied, most people open the policy and start to edit. That is the wrong first step. Often the policy is fine, and the call was made by somebody else: an old key in an environment variable, another profile, the wrong account.</p>
<p>The CLI and SDKs pick credentials without telling you which ones they picked. So ask:</p>
<pre>$ aws sts get-caller-identity
{
  "UserId":  "AROA...:build-42",
  "Account": "111122223333",
  "Arn": "arn:aws:sts::111122223333:assumed-role/ci-deploy/build-42"
}</pre>
<h2>How to read the answer</h2>
<p>Read it in this order.</p>
<ol><li><b>Account.</b> Is this the account you meant? Dev and prod are often two accounts.</li>
<li><b>User or role.</b> Look at the ARN:
<pre>arn:aws:iam::111122223333:user/dana
arn:aws:sts::111122223333:assumed-role/ci-deploy/build-42</pre>
<code>user/</code> means an IAM user with long-term keys. <code>assumed-role/</code> means you are inside a role session.</li>
<li><b>The name.</b> In a role session the first name is the role, <code>ci-deploy</code>. The second is the session name, <code>build-42</code>. Permissions belong to the role. The session name is only a label.</li></ol>
<h2>It works even when it is denied</h2>
<p><code>GetCallerIdentity</code> needs no permission at all. AWS goes further: if an administrator attaches a policy that explicitly denies <code>sts:GetCallerIdentity</code>, the call still works. AWS gives the reason: the same information is returned when access is denied, so a permission would protect nothing.</p>
<p>Remember it as the exception. Everywhere else, an explicit deny ends the discussion. Here it does not.</p>
<details><summary>Stop and think: the call worked. Does that prove your role has permissions?</summary><p>No. It proves that your credentials are valid and shows whose they are. It says nothing about what they are allowed to do.</p></details>
<h2>Work through one</h2>
<p>A developer deploys to prod and gets AccessDenied on <code>dynamodb:CreateTable</code>. The prod role allows it. They run the command and see:</p>
<pre>"Account": "444455556666",
"Arn": "arn:aws:sts::444455556666:assumed-role/dev-readonly/test"</pre>
<p>Wrong account, wrong role. Yesterday's test left three environment variables behind, and environment variables come before the profile. The fix is to unset them. Editing the prod policy would have changed nothing, and it could have opened prod wider than it should be.</p>
<h2>In code</h2>
<p>The same call works from the SDK, and it is a good first line in a function that is denied for no clear reason:</p>
<pre>const me = await sts.send(new GetCallerIdentityCommand({}));
console.log(me.Arn);</pre>`,
keep:`Denied? Run get-caller-identity before you touch a policy. It needs no permission and no deny can block it.`,
src:[['GetCallerIdentity, STS API Reference','https://docs.aws.amazon.com/STS/latest/APIReference/API_GetCallerIdentity.html']],
test:[
{k:'write',skill:'2.1.5',q:`Without looking: what does get-caller-identity tell you, and what permission does it need?`,
 model:`It returns the account, the user ID and the ARN of whoever made the call. It needs no permission, and it works even under an explicit deny.`,
 points:['The account','The ARN of the user or role session','No permission needed','Works even under an explicit deny']},
{k:'pick',skill:'2.1.5',q:`A policy with <code>"Effect": "Deny", "Action": "sts:*", "Resource": "*"</code> is attached to a role. Code running as that role calls GetCallerIdentity, then AssumeRole on another role. What happens?`,
 o:['Both calls are denied','The first call works and the second is denied','The first call is denied and the second works','Both calls work, because STS ignores policies'],a:1,
 why:['GetCallerIdentity cannot be blocked by a policy.','GetCallerIdentity is the exception. AssumeRole follows the normal rule, and the deny wins.','It is the other way round.','STS does not ignore policies. Only GetCallerIdentity needs no permission.']},
{k:'pick',skill:'2.1.3',q:`The output shows <code>arn:aws:sts::111122223333:assumed-role/orders-api/i-0abc</code>. A call was denied. Where do you look for the missing permission?`,
 o:['In the policies of the role orders-api','In the policies of the IAM user i-0abc','In the policies of the session i-0abc','In the policies of the account root user'],a:0,
 why:['The first name after assumed-role is the role, and permissions belong to it.','There is no IAM user here. The ARN says assumed-role.','i-0abc is only the session name. No policy is attached to a name.','The root user did not make this call.']},
{k:'pick',skill:'2.1.5',from:'Day 1: three values',q:`A worker reads role credentials from a JSON file with the fields <code>AccessKeyId</code>, <code>SecretAccessKey</code> and <code>Expiration</code>. The file is five minutes old and every call fails. Why?`,
 o:['The credentials are too new to be active','The file must also hold the role ARN','The file does not hold the session token','The secret must be encrypted with KMS first'],a:2,
 why:['There is no waiting time that explains this.','The ARN is not used to sign a request.','Three fields are there, but Expiration is not a credential. The token is missing.','Credentials are not encrypted with KMS before signing.']}
]},
3:{
ask:`An ECS task must work in another account for three hours. The role in that account allows sessions of 12 hours. Can the task ask for three hours at once?`,
read:`
<h2>First, the normal limits</h2>
<p>When you call AssumeRole, you can say how long the session should last with <code>DurationSeconds</code>.</p>
<ul><li>The shortest is 900 seconds, 15 minutes.</li>
<li>If you say nothing, you get 3,600 seconds, one hour.</li>
<li>The longest is the role's own <b>maximum session duration</b>, a setting between 1 and 12 hours.</li></ul>
<p>So an IAM user can assume a role with a 12-hour maximum and really get 12 hours.</p>
<h2>What chaining is</h2>
<p><b>Role chaining</b> is when you use a role to assume a second role. That is the whole definition. When you chain, a different limit applies: <b>one hour at most</b>. The setting on the second role does not matter, even if it says 12 hours.</p>
<p>If you ask for more than one hour, AWS does not shorten it for you. <b>The call fails.</b></p>
<h2>How to spot it</h2>
<p>The exam will not write the word "chaining". It will describe a caller. Ask one question: <b>is the caller already using a role?</b></p>
<table><thead><tr><th>Who calls AssumeRole</th><th>Already a role?</th><th>Longest session</th></tr></thead><tbody>
<tr><td>IAM user with access keys</td><td>No</td><td>The role's maximum</td></tr>
<tr><td>Lambda function</td><td>Yes, execution role</td><td>1 hour</td></tr>
<tr><td>Code in an ECS task</td><td>Yes, task role</td><td>1 hour</td></tr>
<tr><td>App on EC2</td><td>Yes, instance profile</td><td>1 hour</td></tr>
<tr><td>You, after assume-role</td><td>Yes</td><td>1 hour</td></tr></tbody></table>
<p>In your own terminal, yesterday's command answers it. If the ARN says <code>assumed-role</code>, your next AssumeRole is chaining.</p>
<h2>Work through four calls</h2>
<p>The target role has a maximum of 4 hours.</p>
<ol><li>An IAM user asks for 14,400 seconds, 4 hours. <b>Works.</b> No chaining, and it is within the maximum.</li>
<li>A Lambda function asks for 14,400 seconds. <b>Fails.</b> Chaining, more than one hour.</li>
<li>The same function asks for 3,600 seconds. <b>Works.</b></li>
<li>The same function sends no duration. <b>Works</b>, for one hour, because that is the default.</li></ol>
<details><summary>Stop and think: an IAM user asks for 5 hours on this role. What happens?</summary><p>It fails too, but for another reason. There is no chaining. Five hours is more than the role's own maximum of four.</p></details>
<h2>When the job is longer than an hour</h2>
<p>You do not fight the limit. You call AssumeRole again before the hour ends and continue with the new credentials. Raising the maximum session duration on the target role is the wrong answer, and the exam likes to offer it.</p>`,
keep:`Role to role means one hour. Ask for more and the call fails. It is not shortened.`,
src:[['IAM roles: role chaining','https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles.html'],['AssumeRole: DurationSeconds','https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRole.html']],
test:[
{k:'write',skill:'2.1.7',q:`Without looking: what is role chaining, what is its limit, and what happens if you ask for more?`,
 model:`Role chaining is using a role to assume a second role. The session can last one hour at most, whatever the second role allows. Asking for more makes the call fail.`,
 points:['Using a role to assume another role','One hour at most','The second role\'s own maximum does not change that','Asking for more fails, it is not shortened']},
{k:'pick',skill:'2.1.7',q:`A contractor has an IAM user and may assume the role <code>reports</code>, which has a maximum session of 8 hours. They ask for <code>DurationSeconds=21600</code>, 6 hours. What do they get?`,
 o:['A session of one hour','An error, because of the one-hour limit','A session of eight hours','A session of six hours'],a:3,
 why:['Nothing here cuts it to one hour. An IAM user is not a role.','The one-hour limit is for role chaining. An IAM user is not chaining.','They asked for six, and they get what they asked for.','No chaining, and six hours is under the role\'s maximum.']},
{k:'pick',skill:'2.1.7',q:`An app on EC2 uses its instance profile to assume <code>partner-role</code> in another account. The code sets no duration. The partner role allows 12 hours. How long does the session last?`,
 o:['One hour','Fifteen minutes','Twelve hours','The call fails without a duration'],a:0,
 why:['One hour is the default, and it is also the most that chaining allows.','15 minutes is the shortest you can ask for, not the default.','The role\'s maximum is a ceiling, not the default.','DurationSeconds is optional.']},
{k:'pick',skill:'2.1.3',from:'Day 2: who am I',q:`You open a terminal and are about to assume a role for four hours. Which command tells you if that call would be chaining?`,
 o:['<code>aws iam list-roles</code>','<code>aws sts get-caller-identity</code>','<code>aws iam get-role</code>','<code>aws sts get-session-token</code>'],a:1,
 why:['It lists roles in the account. It does not say which one you are using.','If the ARN contains assumed-role, you are already on a role.','It shows the settings of a role you name, not who you are.','It asks for new credentials. It does not tell you who you are.']}
]},
4:{
ask:`On Fargate, a task starts and its logs arrive in CloudWatch. Then the app inside cannot read an SQS queue. ECS has two roles. Which one do you edit?`,
read:`
<h2>Two workers, two roles</h2>
<p>Two different things make AWS calls when a container runs on ECS.</p>
<ul><li><b>The ECS agent.</b> It belongs to AWS. It prepares the container: gets the image, sends the logs.</li>
<li><b>Your code.</b> It runs inside the container and calls S3, DynamoDB or SQS.</li></ul>
<p>Each has its own role, so your code does not get the agent's permissions and the agent does not get yours.</p>
<table><thead><tr><th></th><th>Task execution role</th><th>Task role</th></tr></thead><tbody>
<tr><td>Used by</td><td>The ECS agent</td><td>Your code</td></tr>
<tr><td>For</td><td>Pulling the image from ECR, sending logs, reading secrets named in the task definition</td><td>Everything your app calls</td></tr>
<tr><td>Setting</td><td><code>executionRoleArn</code></td><td><code>taskRoleArn</code></td></tr></tbody></table>
<p>The names are bad. "Execution role" sounds like the role your code executes with. On Lambda it is. <b>On ECS it is not.</b></p>
<h2>In the task definition</h2>
<pre>{
  "family": "orders",
  "executionRoleArn": "arn:aws:iam::111122223333:role/ecs-agent",
  "taskRoleArn":      "arn:aws:iam::111122223333:role/orders-app",
  "containerDefinitions": [{
    "image": "111122223333.dkr.ecr.us-west-2.amazonaws.com/orders:1.4",
    "secrets": [{ "name": "DB_PASSWORD",
                  "valueFrom": "arn:aws:secretsmanager:..." }]
  }]
}</pre>
<h2>The secrets trap</h2>
<p>Look at <code>secrets</code> above. There, the agent reads the secret and puts it into the container as an environment variable. That happens before your code runs, so it needs the <b>execution role</b>.</p>
<p>If your code calls <code>GetSecretValue</code> itself with the SDK, it needs the <b>task role</b>. Same secret, same action, different role. What decides it is who makes the call.</p>
<h2>Work through three failures</h2>
<ol><li>The task never starts: <code>CannotPullContainerError</code>. The agent failed to get the image. <b>Execution role.</b></li>
<li>The app log says AccessDenied on <code>dynamodb:PutItem</code>. Your code is running, and it was refused. <b>Task role.</b></li>
<li>The task stops because it cannot fetch a secret named in the task definition. The agent again. <b>Execution role.</b></li></ol>
<details><summary>Stop and think: logs arrive, so logging works. Does that prove anything about the task role?</summary><p>No. The agent sends the logs with the execution role. The task role can be empty and logs still arrive.</p></details>
<p>One detail: if you run ECS on your own EC2 instances, the image pull can use the instance's role instead. On Fargate it is always the execution role.</p>
<h2>How to read the question</h2>
<p>You missed this in Lesson 1 because you misread it. So before you look at the options, find the call that failed and ask who made it. Services that already work are in the question to pull you to the wrong role.</p>`,
keep:`The agent uses the execution role. Your code uses the task role. Ask who made the call that failed.`,
src:[['Task IAM role, ECS Developer Guide','https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task-iam-roles.html'],['Task execution IAM role','https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task_execution_IAM_role.html'],['CannotPullContainer errors','https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task_cannot_pull_image.html']],
test:[
{k:'write',skill:'2.1.6',q:`Without looking: name the two ECS roles, who uses each one, and one thing each is for.`,
 model:`The task execution role is used by the ECS agent, for example to pull the image from ECR or send logs. The task role is used by your code, for example to write to DynamoDB.`,
 points:['Task execution role: used by the agent','An example, such as image pull or logs','Task role: used by your code','An example, such as an S3 or DynamoDB call']},
{k:'pick',skill:'2.1.6',q:`A Fargate task definition has a <code>secrets</code> entry that points to a Secrets Manager secret. The task stops before the app starts, because the secret cannot be retrieved. What do you change?`,
 o:['Add GetSecretValue to the task role','Add GetSecretValue to the developer who deploys','Add GetSecretValue to the task execution role','Add GetSecretValue calls to the app\'s start-up code'],a:2,
 why:['The task role is for your code, and your code has not started yet.','The person who deploys does not fetch the secret for the task.','The agent reads secrets named in the task definition, with the execution role.','That could be made to work with the task role, but it rewrites the app instead of fixing the role.']},
{k:'pick',skill:'2.1.3',q:`The team removes that entry. Now the app calls GetSecretValue with the SDK while it runs, and gets AccessDenied. Which role needs the permission?`,
 o:['The task role','The task execution role','Both roles, for the same secret','The ECS service-linked role'],a:0,
 why:['Now your code makes the call, and your code uses the task role.','The agent is not part of this call any more.','Only the caller needs it, and only your code calls.','That role lets ECS manage its own resources. Your app never uses it.']},
{k:'pick',skill:'2.1.7',from:'Day 3: role chaining',q:`The same app uses its task role to assume a role in another account, with <code>DurationSeconds=10800</code>. The target role has a maximum of 6 hours. What happens?`,
 o:['It gets a session of three hours','It gets a session of one hour','It gets a session of six hours','The call fails'],a:3,
 why:['Three hours is under the role\'s maximum, but this is role to role.','AWS does not shorten it for you.','Nobody asked for six hours, and chaining would not allow it.','A task role assuming a role is chaining. More than one hour is an error.']}
]},
5:{
ask:`Someone shows you a policy with no file name and no context. Which one word tells you what it is attached to?`,
read:`
<h2>Attached to who, or attached to what</h2>
<p>A policy that gives permission is attached in one of two places.</p>
<ul><li><b>Identity-based:</b> attached to a user, a group or a role. It says what <i>this identity</i> may do.</li>
<li><b>Resource-based:</b> attached to the thing itself, for example a bucket. It says <i>who</i> may use this thing.</li></ul>
<p>A policy on a role does not need to say who. It is the role. A policy on a bucket must say who, or it means nothing. The word for "who" is <b>Principal</b>.</p>
<h2>Compare two policies</h2>
<p>On a role. No Principal:</p>
<pre>{ "Effect": "Allow",
  "Action": "sqs:SendMessage",
  "Resource": "arn:aws:sqs:us-west-2:111122223333:orders" }</pre>
<p>On the queue. It names who:</p>
<pre>{ "Effect": "Allow",
  "Principal": { "AWS": "arn:aws:iam::111122223333:role/checkout" },
  "Action": "sqs:SendMessage",
  "Resource": "arn:aws:sqs:us-west-2:111122223333:orders" }</pre>
<p>This is a fixed rule, not a habit. A resource-based policy must have a Principal, and an identity-based policy is not allowed to have one.</p>
<h2>The ones to know</h2>
<p>S3 bucket policies, SQS queue policies, KMS key policies, Lambda function policies, and one that surprises people: <b>a role's trust policy</b>.</p>
<p>A role has two sides. Its permissions policies say what it can do. Those are identity-based. Its trust policy says who may assume it. There, the role is the thing being used, so that policy is resource-based and has a Principal:</p>
<pre>{ "Effect": "Allow",
  "Principal": { "Service": "ecs-tasks.amazonaws.com" },
  "Action": "sts:AssumeRole" }</pre>
<h2>Work through one</h2>
<p>An upload to S3 should start a Lambda function, and the function writes a row to DynamoDB. There are two permissions here, in two directions.</p>
<ol><li>S3 calls Lambda. <b>Who</b> may call this function? That goes in the <b>function policy</b>, with Principal <code>s3.amazonaws.com</code>.</li>
<li>Lambda calls DynamoDB. What may <b>this role</b> do? That goes in the <b>execution role</b>, with no Principal.</li></ol>
<details><summary>Stop and think: a permissions boundary has no Principal. Is it identity-based?</summary><p>It is attached to a user or role, but it gives no permission, so it is neither of these two. It only limits. That is Day 7.</p></details>
<h2>One effect you met in your lab</h2>
<p>Permissions policies hang on the role. So <code>aws iam delete-role</code> fails while any are left. First delete the inline policies and detach the managed ones, then delete the role.</p>`,
keep:`If it has a Principal, it is attached to a resource. If it has none, look for the user, group or role it hangs on.`,
src:[['Principal element, IAM User Guide','https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_elements_principal.html'],['Identity-based and resource-based policies','https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_identity-vs-resource.html'],['Lambda function policies','https://docs.aws.amazon.com/lambda/latest/dg/permissions-function-services.html'],['DeleteRole','https://docs.aws.amazon.com/IAM/latest/APIReference/API_DeleteRole.html']],
test:[
{k:'write',skill:'2.1.6',q:`Without looking: how do you tell a resource-based policy from an identity-based one? Give two examples of resource-based policies.`,
 model:`A resource-based policy has a Principal element that names who is allowed, because it is attached to the resource. Examples: S3 bucket policy, SQS queue policy, KMS key policy, Lambda function policy, role trust policy.`,
 points:['It has a Principal element','It is attached to the resource','Two correct examples']},
{k:'pick',skill:'2.1.6',q:`You find this statement: <code>"Effect": "Allow", "Principal": {"Service": "lambda.amazonaws.com"}, "Action": "sts:AssumeRole"</code>. What is it?`,
 o:['A function policy that lets Lambda be invoked','A permissions policy on an execution role','A permissions boundary for a Lambda function','A trust policy that lets Lambda assume a role'],a:3,
 why:['A function policy allows lambda:InvokeFunction, not sts:AssumeRole.','A permissions policy cannot contain a Principal.','A boundary has no Principal and gives nothing.','Principal plus sts:AssumeRole is a trust policy. It says who may use the role.']},
{k:'pick',skill:'2.1.6',q:`Four statements are about to go into a role's permissions policy. Which one is not allowed there?`,
 o:['One that lists two actions','One that names a Principal','One that has a Condition','One that has the effect Deny'],a:1,
 why:['A statement can list many actions.','The principal is the role itself, so the element is not allowed in an identity-based policy.','Conditions are allowed in both types.','Deny is allowed in both types.']},
{k:'pick',skill:'2.1.6',from:'Day 4: ECS roles',q:`A new Fargate service never starts. The error is <code>CannotPullContainerError</code>, and the image is in a private ECR repository in the same account. Which role do you check first?`,
 o:['The task execution role','The task role','The role of the developer','The role of the load balancer'],a:0,
 why:['The agent pulls the image, with the execution role.','The task role is for your code, which has not started.','The developer does not pull the image for the service.','The load balancer sends traffic. It does not pull images.']}
]},
6:{
ask:`A bucket policy allows your role to read objects. Your role has no S3 policy of its own. Does the read work? What do you need to know first?`,
read:`
<h2>Start from no</h2>
<p>Every request starts as denied. Then AWS looks at the policies.</p>
<ol><li>Is there an explicit <b>Deny</b> anywhere? Then it is over. The answer is no.</li>
<li>If not, is there an <b>Allow</b>? Without one, the answer stays no.</li></ol>
<p>Today is about step 2. How many Allows do you need?</p>
<h2>Same account: one is enough</h2>
<p>If the role and the bucket are in the same account, one Allow is enough. It can be on the role or on the bucket. It does not matter which.</p>
<h2>Two accounts: one on each side</h2>
<p>If the role is in account A and the bucket is in account B, you need both:</p>
<ul><li>in A, an identity-based policy that lets the role make the call</li>
<li>in B, a resource-based policy that lets that role in</li></ul>
<p>The reason is simple. Two accounts can have two owners. B decides who may enter its bucket. A decides what its own roles may do. Neither can decide for the other.</p>
<h2>Work through four cases</h2>
<table><thead><tr><th>Role allows</th><th>Bucket allows</th><th>Same account</th><th>Two accounts</th></tr></thead><tbody>
<tr><td>Yes</td><td>No policy</td><td>Works</td><td>Fails</td></tr>
<tr><td>No policy</td><td>Yes</td><td>Works</td><td>Fails</td></tr>
<tr><td>Yes</td><td>Yes</td><td>Works</td><td>Works</td></tr>
<tr><td>Yes</td><td>Explicit Deny</td><td>Fails</td><td>Fails</td></tr></tbody></table>
<p>So the answer to the first question depends on the account. Same account: the read works. Two accounts: it fails until account A also gives the role an S3 permission.</p>
<h2>The usual exam story</h2>
<p>"The bucket policy in the other account names the role, but the call still fails." The bucket side is done. The missing half is in the <b>caller's</b> account. The wrong answers will offer a wider bucket policy or public access.</p>
<details><summary>Stop and think: could you avoid the second policy by assuming a role in account B?</summary><p>You would only move it. Then the role in B must trust you, and your side must allow <code>sts:AssumeRole</code>. Still one Allow on each side.</p></details>
<h2>Two exceptions in the same account</h2>
<p>AWS names two resource policies where an Allow on the identity alone is not enough, even in one account:</p>
<ul><li><b>Role trust policies.</b> The trust policy itself must let you in, by naming you or your account.</li>
<li><b>KMS key policies.</b> The key policy must allow it. This explains the admin who cannot decrypt.</li></ul>
<p>Know that they exist. Each gets its own day later.</p>`,
keep:`Same account: one Allow. Two accounts: one Allow on each side. A Deny anywhere ends it.`,
src:[['Identity-based and resource-based policies','https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_identity-vs-resource.html'],['How AWS evaluates a request','https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic_policy-eval-denyallow.html']],
test:[
{k:'write',skill:'2.1.6',q:`Without looking: when is one Allow enough, when do you need two, and why?`,
 model:`In the same account, one Allow on the identity or on the resource is enough. Across two accounts you need one on each side, because each account controls its own side.`,
 points:['Same account: one Allow, on either side','Two accounts: an Allow on both sides','Each account decides only for its own side']},
{k:'pick',skill:'2.1.6',q:`A Lambda function in account 1111 sends messages to an SQS queue in account 2222. Its execution role allows <code>sqs:SendMessage</code> on that queue. Every send is denied, and there is no Deny anywhere. What is missing?`,
 o:['A trust policy in 2222 that names the queue','A wider SQS permission on the execution role','A queue policy in 2222 that allows the role','A function policy in 1111 that allows SQS'],a:2,
 why:['Trust policies belong to roles, not to queues.','The caller\'s side already allows the action.','The caller\'s side is done. The queue\'s account must let the role in.','That would say who may invoke the function. Here the function is the caller.']},
{k:'pick',skill:'2.1.6',q:`In one account, a role's policy allows <code>dynamodb:PutItem</code> on the table <code>orders</code>. The table has no policy of its own. The role writes an item. What happens?`,
 o:['It works, because one Allow is enough here','It fails, because the table must allow it too','It fails, because a table without a policy denies all','It works, because tables are open inside an account'],a:0,
 why:['Same account, one Allow, no Deny.','Both sides are needed only across accounts.','No policy means no answer from that side. It is not a Deny.','Nothing is open by default. It works because the role has an Allow.']},
{k:'pick',skill:'2.1.6',from:'Day 5: Principal',q:`Which of these policies contains a Principal element?`,
 o:['The permissions policy on a Lambda execution role','An inline policy on an IAM group','The AWS managed policy ReadOnlyAccess','The policy on an SQS queue'],a:3,
 why:['Attached to a role, so it is identity-based.','Attached to a group, so it is identity-based.','It is made to be attached to identities.','Attached to the resource, so it must say who.']}
]},
7:{
ask:`A role has AdministratorAccess and still cannot create a DynamoDB table. There is no Deny in any policy. What can cause that?`,
read:`
<h2>Some policies give, some only limit</h2>
<p>The policies from Day 5 give permission. There is a second family that never gives anything. Think of each one as a ceiling: it says how high your permissions may go, but it does not lift you.</p>
<table><thead><tr><th>Ceiling</th><th>Where it sits</th><th>What it limits</th></tr></thead><tbody>
<tr><td><b>Permissions boundary</b></td><td>On one user or role</td><td>That identity</td></tr>
<tr><td><b>Session policy</b></td><td>Sent with the AssumeRole call</td><td>That one session</td></tr>
<tr><td><b>SCP</b></td><td>On an account or a group of accounts in AWS Organizations</td><td>Users and roles in there</td></tr></tbody></table>
<h2>The rule: you get the overlap</h2>
<p>With a ceiling in place, an action must be allowed by the policy that gives <b>and</b> by the ceiling. AWS calls this the intersection.</p>
<h2>Work through one role</h2>
<p>The identity policy allows <code>s3:*</code> and <code>dynamodb:*</code>. The boundary allows <code>s3:*</code> and <code>logs:*</code>.</p>
<table><thead><tr><th>Call</th><th>Identity policy</th><th>Boundary</th><th>Result</th></tr></thead><tbody>
<tr><td><code>s3:PutObject</code></td><td>Yes</td><td>Yes</td><td>Allowed</td></tr>
<tr><td><code>dynamodb:PutItem</code></td><td>Yes</td><td>No</td><td>Denied</td></tr>
<tr><td><code>logs:PutLogEvents</code></td><td>No</td><td>Yes</td><td>Denied</td></tr></tbody></table>
<p>The last row is the one people get wrong. The boundary lists <code>logs:*</code>, so it looks as if logs should work. But the boundary gives nothing, and nobody else gave it.</p>
<h2>Back to the question</h2>
<p>AdministratorAccess allows everything. But if the role has a boundary that lists only S3, the overlap is only S3. DynamoDB is denied, and no Deny was ever written. An SCP on the account could do the same to every role in it.</p>
<details><summary>Stop and think: a role has a boundary that allows <code>s3:*</code> and no other policy. What can it do in S3?</summary><p>On its own, nothing. A ceiling with nothing under it. It needs a policy that gives S3 access.</p></details>
<h2>Why anyone wants this</h2>
<p>A company lets developers create roles for their own apps. The risk is that a developer creates a role with more power than they have. So the company says: you may create roles, but only with this boundary attached. Whatever they write in the policy, the role cannot go above the ceiling.</p>
<h2>How the exam uses it</h2>
<ul><li>"How do you <b>give</b> access?" A boundary, session policy or SCP is never the answer.</li>
<li>"The policy allows it but it is denied, and there is no Deny." Look for a ceiling.</li></ul>
<p>You may also see RCPs. They are the same idea, set in AWS Organizations, for resources.</p>`,
keep:`Boundaries, session policies and SCPs never give permission. You get only what both the grant and the ceiling allow.`,
src:[['Permissions boundaries, IAM User Guide','https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_boundaries.html'],['Policy types','https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies.html']],
test:[
{k:'write',skill:'2.1.2',q:`Without looking: name the three policy types that only limit, and say how AWS combines them with a policy that gives permission.`,
 model:`Permissions boundary, session policy and SCP. The result is the intersection: an action must be allowed by the policy that gives and by the one that limits.`,
 points:['Permissions boundary','Session policy','SCP','You get only what both allow, the intersection']},
{k:'pick',skill:'2.1.2',q:`A role's policy allows <code>sqs:*</code> and <code>s3:GetObject</code>. Its boundary allows <code>s3:*</code> and <code>dynamodb:*</code>. Which calls can it make?`,
 o:['Every S3 call','<code>s3:GetObject</code> only','All SQS calls and <code>s3:GetObject</code>','All S3 and all DynamoDB calls'],a:1,
 why:['The boundary allows all of S3, but the role was given only GetObject.','It is the only action that both sides allow.','SQS is given, but it is above the ceiling.','That is the boundary read as if it gave permission.']},
{k:'pick',skill:'2.1.2',q:`An app assumes a role that allows <code>dynamodb:*</code>. In the AssumeRole call it passes a session policy that allows <code>dynamodb:GetItem</code> and <code>s3:GetObject</code>. What can the session do?`,
 o:['Read items from DynamoDB and objects from S3','Everything in DynamoDB, and read objects from S3','Everything in DynamoDB','Read items from DynamoDB with GetItem'],a:3,
 why:['A session policy cannot add S3. The role never had it.','A session policy narrows the role. It adds nothing.','The session policy cut DynamoDB down to GetItem.','GetItem is the only action in both.']},
{k:'pick',skill:'2.1.6',from:'Day 6: two accounts',q:`A role in account A has a boundary that allows <code>s3:*</code> and an identity policy that allows only SQS. A bucket policy in account B allows this role to read. The read is denied. What fixes it?`,
 o:['Add s3:GetObject to the role\'s identity policy','Add s3:GetObject to the role\'s boundary','Add a second Allow to the bucket policy in B','Add the role to the bucket\'s trust policy'],a:0,
 why:['Two accounts need an Allow on each side. A\'s side has only a ceiling, and a ceiling gives nothing.','The boundary already allows it. It still gives nothing.','B has already said yes. One Allow there is enough.','Buckets have no trust policy. Roles do.']}
]}
};
