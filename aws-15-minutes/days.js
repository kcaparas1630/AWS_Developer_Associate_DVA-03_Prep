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
]},
8:{
ask:`A role has every permission it needs. Nobody can assume it. Nothing is wrong with its permissions. Where do you look?`,
read:`
<h2>A role has two doors to check</h2>
<p>Every role carries two kinds of policy, and they answer different questions.</p>
<table><thead><tr><th></th><th>Trust policy</th><th>Permissions policy</th></tr></thead><tbody>
<tr><td>Question</td><td>Who may become this role?</td><td>What can the role do?</td></tr>
<tr><td>Type</td><td>Resource-based, has a Principal</td><td>Identity-based, no Principal</td></tr>
<tr><td>How many</td><td>One</td><td>Several</td></tr>
<tr><td>Typical action</td><td><code>sts:AssumeRole</code></td><td><code>s3:GetObject</code>, <code>sqs:SendMessage</code></td></tr></tbody></table>
<p>So a failed AssumeRole is not fixed by giving the role more permissions. The caller never got in.</p>
<h2>Three kinds of Principal</h2>
<pre>"Principal": { "Service": "lambda.amazonaws.com" }
"Principal": { "AWS": "arn:aws:iam::111122223333:role/ci" }
"Principal": { "AWS": "arn:aws:iam::111122223333:root" }</pre>
<ol><li><b>A service.</b> Lambda may use this role for your function.</li>
<li><b>One role or user.</b> Only that identity.</li>
<li><b>A whole account.</b> This one is misread all the time. <code>:root</code> here does not mean the root user. It means the account, and it is the same as writing only the account number.</li></ol>
<h2>Trusting an account is half a yes</h2>
<p>When you trust an account, you hand the decision to that account. Its administrator must still allow <code>sts:AssumeRole</code> on this role, in the policy of the user or role that will call it.</p>
<table><thead><tr><th>Trust policy names</th><th>Caller is in</th><th>Does the caller need its own Allow?</th></tr></thead><tbody>
<tr><td>The caller itself</td><td>The same account</td><td>No</td></tr>
<tr><td>The account</td><td>The same account</td><td>Yes</td></tr>
<tr><td>The caller or its account</td><td>Another account</td><td>Yes</td></tr></tbody></table>
<p>The last row is the rule from Day 6: two accounts, one Allow on each side.</p>
<h2>Work through one</h2>
<p>A company uses a partner's tool. The tool runs in account 4444 and must read reports in your account, 1111.</p>
<ol><li>In 1111, create a role <code>report-reader</code>. Its <b>permissions policy</b> allows <code>s3:GetObject</code> on the reports.</li>
<li>Its <b>trust policy</b> names the tool's role in 4444.</li>
<li>In 4444, the tool's role gets an Allow for <code>sts:AssumeRole</code> on <code>report-reader</code>.</li></ol>
<p>Leave out step 1 and the tool gets in but can do nothing. Leave out step 2 or 3 and it does not get in.</p>
<h2>The deleted role trap</h2>
<p>When you save a trust policy that names a role or user, AWS stores that identity's unique ID, not its name. If someone deletes it and creates a new one with the same name, the new one has a new ID. The trust no longer matches. This is on purpose: otherwise anyone who can create a role could take over an old name. Save the trust policy again with the ARN, and it points to the new role.</p>
<pre>aws iam update-assume-role-policy --role-name report-reader \\
  --policy-document file://trust.json</pre>
<details><summary>Stop and think: this command takes the whole document. What happens to the old trust policy?</summary><p>It is replaced. Start from the current policy when you only want to add one principal.</p></details>`,
keep:`The trust policy says who gets in. The permissions policy says what they can do inside.`,
src:[['Principal element, IAM User Guide','https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_elements_principal.html'],['Create a role for an IAM user','https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-user.html'],['assume-role, CLI reference','https://docs.aws.amazon.com/cli/latest/reference/sts/assume-role.html'],['update-assume-role-policy, CLI reference','https://docs.aws.amazon.com/cli/latest/reference/iam/update-assume-role-policy.html']],
test:[
{k:'write',skill:'2.1.7',q:`Without looking: what does each of a role's two policies decide, and what does it mean when the trust policy names an account ending in <code>:root</code>?`,
 model:`The trust policy decides who may assume the role. The permissions policy decides what the role can do. An account ending in :root means the whole account, not its root user, and the caller there still needs its own Allow for sts:AssumeRole.`,
 points:['Trust policy: who may assume the role','Permissions policy: what the role can do',':root means the whole account, not the root user','The caller still needs an Allow for sts:AssumeRole']},
{k:'pick',skill:'2.1.7',q:`The trust policy of role <code>auditor</code> names <code>arn:aws:iam::111122223333:root</code>. Dana is an IAM user in that account, and her only policy gives read access to S3. Her AssumeRole call on <code>auditor</code> is denied. Why?`,
 o:['Only the root user of the account may assume it','The role auditor has no S3 permissions of its own','Her own policy does not allow sts:AssumeRole on it','IAM users cannot assume a role in their own account'],a:2,
 why:['In a Principal, :root stands for the account, not for its root user.','What the role can do is checked after somebody is inside it.','Trusting the account hands the decision to the account. Dana was not given that permission.','They can. It happens every day.']},
{k:'pick',skill:'2.1.7',q:`The role <code>builder</code> trusts the role <code>ci</code> by its ARN. A cleanup script deletes <code>ci</code>, and a colleague creates it again with the same name and the same policies. What happens when the new <code>ci</code> tries to assume <code>builder</code>?`,
 o:['It fails until the trust policy is saved again','It works, because the ARN is the same as before','It works, but for one session only','It fails, because names cannot be used twice'],a:0,
 why:['The trust policy holds the unique ID of the old role. Saving it again picks up the new one.','The text looks the same, but AWS stored the ID of the deleted role.','There is no such grace session.','The name can be used again. It is just a different role now.']},
{k:'pick',skill:'2.1.6',from:'Day 5: resource-based policies',q:`Four changes are on your to-do list. Which one do you make in a resource-based policy?`,
 o:['Let the role <code>api</code> write to any table in its account','Stop the group <code>interns</code> from deleting objects','Limit the role <code>api</code> to S3 with a boundary','Let ECS tasks use the role <code>orders-app</code>'],a:3,
 why:['That goes on the role, as an identity-based policy.','That goes on the group, as an identity-based policy.','A boundary only limits. It is not a resource-based policy.','That is the trust policy of orders-app, with ecs-tasks.amazonaws.com as Principal.']}
]},
9:{
ask:`You may create Lambda functions. You write the code, pick an execution role that already exists, and the call is refused. The error does not mention Lambda. What is missing?`,
read:`
<h2>You are handing over power</h2>
<p>When you create a function, you tell Lambda: run my code as this role. You never assume the role yourself. You give it to a service.</p>
<p>That is dangerous if nobody checks it. Imagine you can only read logs, but you may create functions. You create one, pick a role with AdministratorAccess, and your code now runs as administrator. So AWS asks a second question: <b>may you hand over this role?</b></p>
<p>That permission is <code>iam:PassRole</code>. The error looks like this:</p>
<pre>User: arn:aws:iam::111122223333:user/dana is not authorized
to perform: iam:PassRole on resource:
arn:aws:iam::111122223333:role/orders-fn</pre>
<h2>Three things must be true</h2>
<table><thead><tr><th>What</th><th>Where it is set</th><th>What it answers</th></tr></thead><tbody>
<tr><td>PassRole</td><td>On <b>you</b>, the person or pipeline that creates the function</td><td>May you hand over this role?</td></tr>
<tr><td>Trust policy</td><td>On the role</td><td>May Lambda use this role?</td></tr>
<tr><td>Permissions policy</td><td>On the role</td><td>What may the code do?</td></tr></tbody></table>
<p>The first one fails with the message above. If the second one is wrong, Lambda says that the role cannot be assumed by Lambda. If the third one is wrong, the function is created, and it fails later when the code makes its first call.</p>
<h2>Write it narrow</h2>
<pre>{ "Effect": "Allow",
  "Action": "iam:PassRole",
  "Resource": "arn:aws:iam::111122223333:role/orders-fn",
  "Condition": { "StringEquals": {
    "iam:PassedToService": "lambda.amazonaws.com" } } }</pre>
<ul><li><b>Resource</b> says which role you may hand over. With <code>*</code> you may hand over every role, also the administrator one.</li>
<li><b>iam:PassedToService</b> says which service may receive it.</li></ul>
<h2>It is a permission, not a call</h2>
<p>There is no PassRole command to run. AWS checks it while you make another call, for example when you create a function. This has a side effect: <b>CloudTrail has no PassRole entry.</b> To see who gave which role to what, look for the call that created or changed the resource, such as CreateFunction.</p>
<details><summary>Stop and think: your code in a Lambda function calls AssumeRole. Does it need PassRole?</summary><p>No. It becomes the other role itself, so it needs <code>sts:AssumeRole</code>. PassRole is only for giving a role to a service.</p></details>
<h2>Same account only</h2>
<p>You can pass a role only to a service in the same account as the role. If your function must work in another account, give it a role at home, and let that role assume the one over there.</p>
<h2>How the exam uses it</h2>
<p>The story is often a pipeline or a new developer: "has full Lambda access, and creating the function fails". The answer is PassRole on that one role. Wrong answers will change the execution role or offer AdministratorAccess.</p>`,
keep:`PassRole sits on the person who hands over the role, not on the role. Assume means become it. Pass means give it to a service.`,
src:[['Pass a role to an AWS service, IAM User Guide','https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_passrole.html'],['Lambda identity and access troubleshooting','https://docs.aws.amazon.com/lambda/latest/dg/security_iam_troubleshoot.html'],['Pass a role to one service: example policy','https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_examples_iam-passrole-service.html'],['Lambda execution role','https://docs.aws.amazon.com/lambda/latest/dg/lambda-intro-execution-role.html']],
test:[
{k:'write',skill:'2.1.6',q:`Without looking: what does <code>iam:PassRole</code> allow, who needs it, and how is it different from <code>sts:AssumeRole</code>?`,
 model:`PassRole lets someone give a role to an AWS service, for example an execution role to Lambda. The person or pipeline that creates the resource needs it. AssumeRole is different: the caller becomes the role itself and gets its temporary credentials.`,
 points:['It allows giving a role to an AWS service','The one who creates or changes the resource needs it','AssumeRole means the caller becomes the role itself']},
{k:'pick',skill:'2.1.6',from:'Day 2: reading the ARN',q:`A pipeline fails with: <code>User: arn:aws:sts::111122223333:assumed-role/pipeline-deploy/run-77 is not authorized to perform: iam:PassRole on resource: arn:aws:iam::111122223333:role/invoice-fn</code>. Where do you add the permission?`,
 o:['On the role <code>invoice-fn</code>','On the role <code>pipeline-deploy</code>','On the IAM user <code>run-77</code>','On the trust policy of <code>pipeline-deploy</code>'],a:1,
 why:['That is the role being handed over. The one who hands it over needs the permission.','It made the call. The first name after assumed-role is the role, and permissions belong to it.','run-77 is only a session name. No such user exists.','A trust policy says who may use the role, not what the role may do.']},
{k:'pick',skill:'2.1.6',q:`A developer has <code>lambda:*</code> and may pass the role <code>batch-app</code>, which was made for EC2. Creating a function with it fails: the role cannot be assumed by Lambda. They wait and try again, with the same result. What fixes it?`,
 o:['Give the developer iam:PassRole on every role in the account','Add lambda:InvokeFunction to the permissions of batch-app','Let the developer assume the role batch-app before the call','Trust <code>lambda.amazonaws.com</code> in the role'],a:3,
 why:['Passing was allowed. The error is about Lambda, not about the developer.','That would let the role call functions. It does not let Lambda use the role.','The developer does not need to become the role to hand it over.','A role made for EC2 trusts only EC2. The trust policy must name Lambda.']},
{k:'pick',skill:'2.1.6',q:`An auditor asks who gave the role <code>admin-tools</code> to a Lambda function last week. A search for PassRole events in CloudTrail finds nothing. What do you do?`,
 o:['Search for the event that created or changed the function','Turn on data events, and PassRole will be listed from now on','Search for AssumeRole events made by that developer','Report that the role was never given to a function'],a:0,
 why:['PassRole is checked inside another call, and that call names the role.','PassRole is not a call, so no kind of event will list it.','The developer did not become the role. They gave it to Lambda.','No PassRole entry proves nothing, because there never is one.']}
]},
10:{
ask:`A policy lets your app download every file in a bucket. The same app cannot show a list of the files. The bucket name is correct in both places. What is different?`,
read:`
<h2>A bucket and its objects are two resources</h2>
<p>S3 has two ARNs that look almost the same:</p>
<pre>arn:aws:s3:::reports         the bucket
arn:aws:s3:::reports/*       the objects in it</pre>
<p>To a policy these are different things. The first does not include the second, and the second does not include the first.</p>
<h2>Each action belongs to one of them</h2>
<table><thead><tr><th>You want to</th><th>Action</th><th>Resource</th></tr></thead><tbody>
<tr><td>List the files</td><td><code>s3:ListBucket</code></td><td>Bucket</td></tr>
<tr><td>Read a file</td><td><code>s3:GetObject</code></td><td>Object</td></tr>
<tr><td>Write a file</td><td><code>s3:PutObject</code></td><td>Object</td></tr>
<tr><td>Delete a file</td><td><code>s3:DeleteObject</code></td><td>Object</td></tr></tbody></table>
<p>To decide, ask: does this action work on one file, or on the bucket as a whole? A list is a question to the bucket.</p>
<p>One name does not match. The API call is <code>ListObjectsV2</code>, but the permission is <code>s3:ListBucket</code>. There is no permission called ListObjects to look for.</p>
<h2>So you write two statements</h2>
<pre>[
 { "Effect": "Allow",
   "Action": "s3:ListBucket",
   "Resource": "arn:aws:s3:::reports" },
 { "Effect": "Allow",
   "Action": ["s3:GetObject", "s3:PutObject"],
   "Resource": "arn:aws:s3:::reports/*" }
]</pre>
<p>If an action and its ARN do not fit, AWS does not complain in a useful way. The statement simply matches nothing, and you get AccessDenied.</p>
<h2>One folder only</h2>
<p>For objects, put the folder in the ARN: <code>reports/2026/*</code>. For the list you cannot do that, because the resource is the bucket. There you use a condition:</p>
<pre>{ "Effect": "Allow",
  "Action": "s3:ListBucket",
  "Resource": "arn:aws:s3:::reports",
  "Condition": { "StringLike": { "s3:prefix": "2026/*" } } }</pre>
<h2>The 403 that should be a 404</h2>
<p>Your code asks for a file that does not exist. What comes back depends on <code>s3:ListBucket</code>:</p>
<ul><li>You have it: <b>404</b>, no such key.</li>
<li>You do not have it: <b>403</b>, access denied.</li></ul>
<p>Without the right to list, S3 does not tell you that the file is missing. So a 403 on GetObject can mean "not allowed", or it can mean "not there". Check the key before you change the policy.</p>
<details><summary>Stop and think: which permission does HeadObject need, the call that checks if one file exists?</summary><p><code>s3:GetObject</code>, on the object ARN. It asks about one file, not about the bucket.</p></details>`,
keep:`List asks the bucket: no slash. Get, Put and Delete touch objects: slash star.`,
src:[['How Amazon S3 works with IAM','https://docs.aws.amazon.com/AmazonS3/latest/userguide/security_iam_service-with-iam.html'],['Policies and permissions in Amazon S3','https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-policy-language-overview.html'],['GetObject: 403 and 404','https://docs.aws.amazon.com/AmazonS3/latest/API/API_GetObject.html'],['Variables page: s3:prefix example','https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_variables.html']],
test:[
{k:'write',skill:'2.1.6',q:`Without looking: write the two S3 ARNs for a bucket called <code>photos</code>, and name one action that belongs to each.`,
 model:`arn:aws:s3:::photos is the bucket, for s3:ListBucket. arn:aws:s3:::photos/* is the objects, for example s3:GetObject, s3:PutObject or s3:DeleteObject.`,
 points:['arn:aws:s3:::photos for the bucket','s3:ListBucket goes with the bucket','arn:aws:s3:::photos/* for the objects','An object action, such as s3:GetObject']},
{k:'pick',skill:'2.1.6',q:`A function checks for a file and creates it if S3 answers 404. For missing files it gets 403, so it never creates them. Reading and writing existing files works. The role allows only <code>s3:GetObject</code> and <code>s3:PutObject</code> on <code>arn:aws:s3:::cache/*</code>. What makes S3 answer 404?`,
 o:['Allow s3:GetObject on <code>arn:aws:s3:::cache</code> as well','Allow s3:DeleteObject on <code>arn:aws:s3:::cache/*</code>','Remove the bucket policy, so that no Deny can match','Allow s3:ListBucket on <code>arn:aws:s3:::cache</code>'],a:3,
 why:['GetObject is an object action. On the bucket ARN it matches nothing.','Deleting has nothing to do with this answer.','Nothing says there is a Deny. Existing files can be read.','S3 only says that a key is missing to callers who may list the bucket.']},
{k:'pick',skill:'2.1.6',q:`A role has one statement: allow <code>s3:PutObject</code> on <code>arn:aws:s3:::invoices</code>. Every upload to the bucket is denied. Why?`,
 o:['Uploads also need s3:ListBucket on the bucket','The ARN names the bucket, and uploads need the objects','The ARN must contain the account number and Region','A bucket policy must also allow uploads by this role'],a:1,
 why:['Writing a file does not need the right to list.','PutObject works on objects, so the ARN must end in /*.','S3 bucket ARNs of this kind have neither. The two empty places are normal.','In one account, one Allow is enough. This one just matches nothing.']},
{k:'pick',skill:'2.1.3',from:'Day 1: which credentials win',q:`On EC2, a program creates its S3 client with an access key written in the code. The server also has a different key in its environment variables, and an instance profile. Which one signs the calls?`,
 o:['The instance profile, because the program runs on EC2','The key in the environment variables','The key written in the code','The one that AWS last issued'],a:2,
 why:['It comes last in the chain. The SDK stops long before it.','Environment variables are only used when the code gives nothing.','Credentials given directly to the client always come first. This is why a forgotten key in code is hard to notice.','Age plays no part. Only the place counts.']}
]},
11:{
ask:`You want nobody to delete a table without MFA. You write a Deny for calls where MFA is false. A script with access keys and no MFA still deletes the table. How?`,
read:`
<h2>A condition decides when a statement counts</h2>
<p>A statement has an effect, an action and a resource. A <b>Condition</b> adds "but only if". If the condition is not true, AWS acts as if the statement were not there.</p>
<pre>"Condition": { "Bool":     { "aws:MultiFactorAuthPresent": "true" } }
               operator      key                             value</pre>
<h2>Three keys to know</h2>
<table><thead><tr><th>Key</th><th>What it tells you</th><th>Operator</th></tr></thead><tbody>
<tr><td><code>aws:MultiFactorAuthPresent</code></td><td>Was MFA used to get these credentials?</td><td><code>Bool</code></td></tr>
<tr><td><code>aws:SourceIp</code></td><td>The public IP address the call came from</td><td><code>IpAddress</code></td></tr>
<tr><td><code>aws:SecureTransport</code></td><td>Did the call use HTTPS?</td><td><code>Bool</code></td></tr></tbody></table>
<h2>How several conditions combine</h2>
<ul><li>Different keys: <b>all</b> must be true.</li>
<li>Several values for one key: <b>one</b> is enough.</li></ul>
<pre>"Condition": {
  "Bool":      { "aws:MultiFactorAuthPresent": "true" },
  "IpAddress": { "aws:SourceIp": ["203.0.113.0/24", "198.51.100.0/24"] }
}</pre>
<p>Read it aloud: with MFA, and from the first office or the second office.</p>
<h2>The missing key</h2>
<p>Now the script from the question. The key for MFA is not always there:</p>
<table><thead><tr><th>Caller</th><th>The key is</th></tr></thead><tbody>
<tr><td>Signed in to the console with MFA</td><td><code>true</code></td></tr>
<tr><td>Signed in to the console without MFA</td><td><code>false</code></td></tr>
<tr><td>Long-term access keys</td><td><b>not in the request</b></td></tr></tbody></table>
<p>A missing key is not "false". It matches nothing. So this Deny does not catch the script:</p>
<pre>"Effect": "Deny",
"Condition": { "Bool": { "aws:MultiFactorAuthPresent": "false" } }</pre>
<p>The fix is one word. <code>IfExists</code> means: if the key is missing, treat the condition as true.</p>
<pre>"Condition": { "BoolIfExists": { "aws:MultiFactorAuthPresent": "false" } }</pre>
<p>Now access keys without MFA are denied too. This is what you want, but it also stops every script that uses such keys.</p>
<details><summary>Stop and think: in an <b>Allow</b> with <code>"Bool": "true"</code>, is a missing key dangerous?</summary><p>No. The condition does not match, so the Allow does not count, and the call stays denied. A missing key is only a hole in a Deny.</p></details>
<h2>The same trap with IP addresses</h2>
<p>If a call goes through a VPC endpoint, <code>aws:SourceIp</code> is not in the request. An Allow with <code>IpAddress</code> then stops working. A Deny with <code>NotIpAddress</code>, "deny everyone who is not in the office", matches and blocks the call. When something breaks right after a team adds a VPC endpoint, look here.</p>`,
keep:`Different keys: all must match. A missing key is not false, so a Deny on MFA needs BoolIfExists.`,
src:[['Global condition keys, IAM User Guide','https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_condition-keys.html'],['Several keys or values in a condition','https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_condition-logic-multiple-context-keys-or-values.html'],['Condition operators and IfExists','https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_elements_condition_operators.html'],['Secure API access with MFA','https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_mfa_configure-api-require.html']],
test:[
{k:'write',skill:'2.1.2',q:`Without looking: what do <code>aws:SourceIp</code> and <code>aws:SecureTransport</code> check, and how does AWS combine two different keys in one Condition block?`,
 model:`aws:SourceIp checks the public IP address the call came from. aws:SecureTransport checks if the call used HTTPS. When a block has two different keys, both must be true.`,
 points:['aws:SourceIp: the public IP address of the caller','aws:SecureTransport: was HTTPS used','Two different keys: both must be true']},
{k:'pick',skill:'2.1.2',q:`A policy denies <code>dynamodb:DeleteTable</code> with <code>"Bool": {"aws:MultiFactorAuthPresent": "false"}</code>. In a test, console users without MFA are stopped. A cron job with an IAM user's access keys still deletes tables. Which change closes the hole?`,
 o:['Use BoolIfExists','Change "false" to "true"','Add aws:SecureTransport to the condition','Move the Deny to a permissions boundary'],a:0,
 why:['With access keys the MFA key is missing. IfExists makes the Deny count in that case.','Then it would deny the people who did use MFA.','Conditions add up, so a second key makes the Deny match less often.','The condition would still not match there. The place is not the problem.']},
{k:'pick',skill:'2.1.2',q:`The only policy of a support engineer allows <code>ec2:RebootInstances</code>. Its condition asks for <code>aws:MultiFactorAuthPresent</code> to be true and for <code>aws:SourceIp</code> to be in the office range. At home, signed in with MFA, they try a reboot. What happens?`,
 o:['Allowed, because MFA is the stronger of the two','Allowed, because one of the two is true','Denied, because both must be true','Denied, because MFA works only in the office'],a:2,
 why:['AWS does not rank conditions.','One is enough only for several values of the same key. These are two keys.','The IP does not match, so the Allow does not count, and nothing else allows it.','MFA was accepted. The IP address is what failed.']},
{k:'pick',skill:'2.1.5',from:'Day 2: who am I',q:`A policy denies every action on every resource unless the call comes from the office network. A contractor in a café runs <code>aws sts get-caller-identity</code> and then <code>aws s3 ls</code>. What do they see?`,
 o:['Two errors, because the Deny covers every action','Their identity, then an error','An error, then the list of buckets','Two answers, because reading is never denied'],a:1,
 why:['The Deny covers it on paper, but this one STS call works anyway.','No policy can block GetCallerIdentity. For S3 the Deny counts, because the IP is outside the range.','It is the other way round.','Reading can be denied like anything else. Only GetCallerIdentity is special.']}
]},
12:{
ask:`Two hundred people share one bucket. Each may open only their own folder. Do you write two hundred policies?`,
read:`
<h2>Leave a blank in the policy</h2>
<p>No. You write one policy with a blank in it, and AWS fills in the blank on every request. The blank is a <b>policy variable</b>:</p>
<pre>{ "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:GetObject", "s3:PutObject"],
    "Resource": "arn:aws:s3:::team-files/home/\${aws:username}/*"
  }] }</pre>
<p>When the IAM user <code>dana</code> calls, AWS reads the resource as <code>home/dana/*</code>. For <code>lee</code> it is <code>home/lee/*</code>. You attach the policy to a group once, and a new person needs no new policy.</p>
<h2>The list needs it too</h2>
<p>From Day 10: a list is a question to the bucket, so the folder goes into a condition. Variables work there as well:</p>
<pre>"Action": "s3:ListBucket",
"Resource": "arn:aws:s3:::team-files",
"Condition": { "StringLike": {
  "s3:prefix": "home/\${aws:username}/*" } }</pre>
<p>These are the only two places. A variable can stand in <b>Resource</b> and in string comparisons in <b>Condition</b>. In Resource it can replace the last part of the ARN, not the service or the account.</p>
<h2>The Version line matters</h2>
<p>Variables came with the policy language <code>2012-10-17</code>. If you leave the <code>Version</code> line out, AWS uses the older language, 2008-10-17. Nothing fails when you save. AWS just looks for a folder that is really called <code>\${aws:username}</code>, with the dollar sign, and everybody is denied.</p>
<h2>Which variable fits the caller</h2>
<p><code>aws:username</code> exists only for <b>IAM users</b>. A role session has no user name. If your people sign in through a role, the blank stays empty, and a Resource with an empty variable matches nothing.</p>
<table><thead><tr><th>Caller</th><th>Use</th></tr></thead><tbody>
<tr><td>IAM user</td><td><code>\${aws:username}</code></td></tr>
<tr><td>Role or user with a tag</td><td><code>\${aws:PrincipalTag/team}</code></td></tr></tbody></table>
<p>The second one reads a tag on the caller. One policy then serves every team: the role tagged <code>team=blue</code> gets <code>blue/*</code>, the role tagged <code>team=red</code> gets <code>red/*</code>. Giving access by tags is called <b>attribute-based access control</b>, ABAC.</p>
<h2>Work through one</h2>
<p>A role has the tag <code>team=blue</code>, and its policy allows <code>s3:GetObject</code> on <code>arn:aws:s3:::data/\${aws:PrincipalTag/team}/*</code>.</p>
<ol><li>It reads <code>data/blue/a.csv</code>. <b>Allowed.</b></li>
<li>It reads <code>data/red/a.csv</code>. <b>Denied</b>, no statement matches.</li>
<li>Someone removes the tag. It reads <code>data/blue/a.csv</code>. <b>Denied</b>, the blank is empty.</li></ol>
<details><summary>Stop and think: who must not be able to change that tag?</summary><p>The people who use the role. Whoever can change the tag can choose the folder. With ABAC, the right to tag is the right to give access.</p></details>`,
keep:`One policy, one blank: AWS fills in who is calling. It needs Version 2012-10-17, and aws:username exists only for IAM users.`,
src:[['Policy variables, IAM User Guide','https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_variables.html'],['Global condition keys: aws:username, aws:PrincipalTag','https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_condition-keys.html'],['ABAC tutorial','https://docs.aws.amazon.com/IAM/latest/UserGuide/tutorial_attribute-based-access-control.html']],
test:[
{k:'write',skill:'2.1.2',q:`Without looking: what does a policy variable do, in which two policy elements can it stand, and which line must the policy have?`,
 model:`AWS replaces the variable with a value from the request, for example the name of the caller, so one policy fits many people. It can stand in Resource and in Condition. The policy needs "Version": "2012-10-17".`,
 points:['AWS fills it in from the request, for each caller','It can stand in Resource','It can stand in Condition','Version 2012-10-17']},
{k:'pick',skill:'2.1.2',q:`A new policy gives IAM users access to <code>arn:aws:s3:::docs/\${aws:username}/*</code>. It saves without an error, and every user is denied in their own folder. The user names and folder names match. What do you check first?`,
 o:['If each user has a tag with the folder name','If the policy has <code>"Version": "2012-10-17"</code>','If the bucket has a trust policy for the users','If the policy is attached to each user and not to a group'],a:1,
 why:['This policy uses the user name, not a tag.','Without that line, the older language is used, and the variable is read as plain text.','Buckets have no trust policy. Roles do.','A policy on a group works for its users.']},
{k:'pick',skill:'2.1.2',q:`A company replaces its IAM users with roles that people assume. A policy with <code>\${aws:username}</code> in the Resource worked for years. Now it gives access to nothing. What is the smallest change that keeps one shared policy?`,
 o:['Write one policy for each role, with the folder name in it','Set the session name of each role to the old user name','Replace the variable with a star, so that it always matches','Tag the roles and use <code>\${aws:PrincipalTag/folder}</code>'],a:3,
 why:['It works, but it is the many policies you wanted to avoid.','The session name does not fill aws:username. Only IAM users have it.','Then everybody can open every folder.','A role has no user name, but it can have a tag, and one policy can read it.']},
{k:'pick',skill:'2.1.6',from:'Day 7: policies that only limit',q:`A new role has no policies and must read one bucket in its own account. Four colleagues each suggest one change. Which one is enough?`,
 o:['An SCP on the account that allows s3:GetObject','A permissions boundary that allows s3:GetObject','An inline policy that allows s3:GetObject','A session policy that allows s3:GetObject'],a:2,
 why:['An SCP limits an account. It gives nothing to a role.','A boundary is a ceiling. There is still nothing under it.','It is identity-based, so it gives permission. In one account, one Allow is enough.','A session policy can only narrow what the role already has, and it has nothing.']}
]},
13:{
ask:`You build an app for customers. They need to sign up, sign in and reset a password. Who stores the passwords, and what does your app get after a sign-in?`,
read:`
<h2>Your customers are not IAM users</h2>
<p>IAM users and roles are for people and code that work <b>in</b> your AWS account. Your app's customers never touch the account. They need a login for your app, and that is a different thing.</p>
<p>You could write this yourself: store passwords safely, send codes by email, lock out attackers. Or you use an <b>Amazon Cognito user pool</b>.</p>
<h2>What a user pool is</h2>
<p>A user pool is a <b>directory of users plus a sign-in service</b>. It does the parts you do not want to build:</p>
<ul><li>sign-up, sign-in and password reset</li>
<li>MFA</li>
<li>sign-in with Google or Apple, or with a company login over SAML or OIDC</li></ul>
<p>It also changes who sees the password. Your backend does not. Cognito checks it.</p>
<h2>What your app gets back</h2>
<p>After a sign-in, Cognito gives the app <b>tokens</b>. They are JSON Web Tokens, JWTs: signed text that says who the user is. The app sends a token with each request, and your API checks it.</p>
<ol><li>The user signs in to the user pool.</li>
<li>The user pool returns tokens to the app.</li>
<li>The app calls your API with a token.</li>
<li>Your API checks the token and answers.</li></ol>
<p>If the user came through Google, step 2 is the same. Your app still gets tokens <b>from the user pool</b>. So your API has to understand only one kind of token.</p>
<h2>What it does not give you</h2>
<p>Tokens are not AWS credentials. No S3 or DynamoDB call can be signed with them. For that there is a second part of Cognito with a very similar name, the <b>identity pool</b>, on Day 15.</p>
<p>For now: <b>user pool</b> = who are you. <b>Identity pool</b> = here are AWS credentials.</p>
<h2>App clients</h2>
<p>Each app that uses the pool is registered as an <b>app client</b> and has a client ID. A server can also have a <b>client secret</b>. An app that runs in a browser or on a phone must not have one, because anyone can take the app apart and read it. You choose this when you create the app client, and you <b>cannot change it later</b>.</p>
<h2>Your own rules: Lambda triggers</h2>
<p>A user pool can call your Lambda functions at fixed moments:</p>
<table><thead><tr><th>Trigger</th><th>When</th><th>Used for</th></tr></thead><tbody>
<tr><td>Pre sign-up</td><td>Before the sign-up is processed</td><td>Accept or reject it</td></tr>
<tr><td>Post confirmation</td><td>After the user is confirmed</td><td>Send a welcome message</td></tr>
<tr><td>Pre token generation</td><td>Before tokens are made</td><td>Add or remove claims</td></tr></tbody></table>
<details><summary>Stop and think: customers sign in and your API runs on API Gateway and Lambda. Do you need an identity pool?</summary><p>No. The app calls your API with a token. The Lambda function uses its own execution role for AWS calls. The customer never needs AWS credentials.</p></details>`,
keep:`A user pool is the login for your app: it checks the password and returns tokens. Tokens are not AWS credentials.`,
src:[['What is Amazon Cognito?','https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html'],['App clients','https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-settings-client-apps.html'],['Lambda triggers','https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-working-with-lambda-triggers.html'],['Sign-in with other identity providers','https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-identity-federation.html']],
test:[
{k:'write',skill:'2.1.1',q:`Without looking: what does a Cognito user pool do for your app, what does the app get after a sign-in, and what can it not do with that?`,
 model:`A user pool is a user directory that handles sign-up and sign-in. After a sign-in the app gets tokens (JWTs) that say who the user is. Tokens are not AWS credentials, so they cannot sign calls to services such as S3.`,
 points:['A user directory with sign-up and sign-in','The app gets tokens (JWTs)','Tokens are not AWS credentials']},
{k:'pick',skill:'2.1.1',q:`An internal tool uses a user pool with open sign-up. Only people with an <code>@example.com</code> address may register. Others must be stopped before an account exists. What do you use?`,
 o:['A post confirmation trigger that deletes other users','An app client secret that only employees know','A pre sign-up Lambda trigger that rejects them','An IAM policy with a condition on the email address'],a:2,
 why:['It runs after the user is confirmed, so the account already exists.','The secret belongs to an app, not to people.','It runs before the sign-up is processed, and it can refuse it.','App users are not IAM identities, so IAM policies do not see their sign-up.']},
{k:'pick',skill:'2.1.1',q:`A team made an app client with a client secret, for a server. Now they want to use the same user pool from a web app that runs only in the browser. What should they do?`,
 o:['Create a second app client, without a secret','Remove the secret from the app client they have','Put the secret into the web app in encrypted form','Create a second user pool and copy the users over'],a:0,
 why:['One pool can have many app clients. Code in a browser cannot keep a secret, so this one has none.','That setting cannot be changed after the app client is created.','The browser must be able to decrypt it, so the user can too.','The users and the pool are fine. Only the app client is wrong.']},
{k:'pick',skill:'2.1.3',from:'Day 4: ECS roles',q:`An app on Fargate gets its image from ECR, receives <code>DB_PASSWORD</code> through <code>secrets</code> in the task definition, and calls <code>AdminGetUser</code> on a user pool with the SDK. Which permission belongs on the task role?`,
 o:['Pulling the image from ECR','Reading the secret with the database password','All three of them','Only <code>cognito-idp:AdminGetUser</code>'],a:3,
 why:['The agent pulls the image, with the execution role.','A secret named in the task definition is read by the agent, before your code runs.','Two of the three calls are not made by your code.','It is the only one of the three calls that your code makes.']}
]},
14:{
ask:`After a sign-in, Cognito gives your app three tokens. Your API should let the user in. Which one do you send, and what are the other two for?`,
read:`
<h2>Three tokens, three jobs</h2>
<table><thead><tr><th>Token</th><th>Says</th><th>Goes to</th></tr></thead><tbody>
<tr><td><b>ID token</b></td><td>Who the user is: name, email</td><td>Your app, to show and use</td></tr>
<tr><td><b>Access token</b></td><td>What the user may do: scopes, groups</td><td>Your API</td></tr>
<tr><td><b>Refresh token</b></td><td>Nothing you can read</td><td>Back to Cognito, to get new tokens</td></tr></tbody></table>
<p>The first two are JWTs, and anyone who has them can read them. So put nothing secret in there. The refresh token is encrypted, and only the user pool can read it.</p>
<h2>How long they live</h2>
<table><thead><tr><th>Token</th><th>If you change nothing</th><th>You can set</th></tr></thead><tbody>
<tr><td>ID and access</td><td>1 hour</td><td>5 minutes to 1 day</td></tr>
<tr><td>Refresh</td><td>30 days</td><td>1 hour to 10 years</td></tr></tbody></table>
<p>This is why a user stays signed in for weeks, although the access token ends after an hour. The app sends the refresh token to Cognito and gets new ID and access tokens. The user sees nothing.</p>
<h2>What your API must check</h2>
<p>Anyone can write text that looks like a token. Never trust one before you check it:</p>
<ol><li><b>The signature,</b> with the public keys of your user pool.</li>
<li><b>The time:</b> <code>exp</code> is not over.</li>
<li><b>The issuer:</b> <code>iss</code> is your user pool.</li>
<li><b>The app client:</b> <code>client_id</code> in an access token, <code>aud</code> in an ID token.</li>
<li><b>The kind:</b> <code>token_use</code> says <code>access</code> or <code>id</code>.</li></ol>
<p>In Node.js, use the AWS library <code>aws-jwt-verify</code>. In API Gateway, a Cognito authorizer checks the token for you.</p>
<h2>The API Gateway detail</h2>
<p>On a REST API with a Cognito authorizer, one setting decides which token the method expects:</p>
<ul><li>The method has <b>no scopes</b>: API Gateway expects an <b>ID token</b>.</li>
<li>The method has <b>scopes</b>: it expects an <b>access token</b> with at least one of them.</li></ul>
<p>The wrong kind gets <b>401 Unauthorized</b>, although the user is signed in and the token is fresh. A <b>scope</b> is a named right, for example <code>orders/write</code>.</p>
<p>So the rule for the question above is: the access token is the one made for APIs. The ID token at an API is the special case of a method without scopes.</p>
<details><summary>Stop and think: you sign a user out everywhere. Your code checks only signature and time. Is the old access token useless now?</summary><p>No. Both checks still pass until it expires, because they never ask Cognito. This is a good reason to keep access tokens short.</p></details>`,
keep:`ID token: who you are. Access token: what you may do, send it to the API. Refresh token: back to Cognito for new ones.`,
src:[['User pool tokens','https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-tokens-with-identity-providers.html'],['Verify a JSON web token','https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-tokens-verifying-a-jwt.html'],['Refresh tokens','https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-the-refresh-token.html'],['App client settings: default token lifetimes','https://docs.aws.amazon.com/cognito-user-identity-pools/latest/APIReference/API_UserPoolClientType.html'],['Quotas: token lifetimes','https://docs.aws.amazon.com/cognito/latest/developerguide/quotas.html'],['REST API with a user pool','https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-enable-cognito-user-pool.html']],
test:[
{k:'write',skill:'2.1.2',q:`Without looking: name the three tokens of a user pool, and say in a few words what each one is for.`,
 model:`The ID token says who the user is. The access token says what the user may do and goes to the API. The refresh token goes back to Cognito to get new ID and access tokens.`,
 points:['ID token: who the user is','Access token: what the user may do, for the API','Refresh token: gets new tokens from Cognito']},
{k:'pick',skill:'2.1.2',q:`A method in a REST API has a Cognito authorizer and the scope <code>orders/write</code>. The app sends the ID token it got one minute ago. Every call returns 401. What do you change?`,
 o:['Send the access token instead','Send the refresh token instead','Raise the lifetime of the ID token','Give the user an IAM role for the API'],a:0,
 why:['With a scope on the method, API Gateway expects an access token and looks for the scope in it.','The refresh token is for Cognito only.','It is one minute old. Time is not the problem.','This method uses a Cognito authorizer, not IAM.']},
{k:'pick',skill:'2.1.2',q:`Users complain that a mobile app asks for their password again after every hour. The user pool has its default settings. What should the app do?`,
 o:['Store the password on the phone and sign in again','Send the expired access token to Cognito for a new one','Use the ID token when the access token has expired','Send the refresh token to Cognito for new tokens'],a:3,
 why:['Never store the password. A token exists for exactly this.','An expired access token cannot be exchanged.','It has the same one-hour life, and it is not a spare access token.','It lives for 30 days by default, so the user stays signed in.']},
{k:'pick',skill:'2.1.7',from:'Day 3: role chaining',q:`An ECS task copies files into another account and needs about three hours. It assumes a role there with its task role. How should the code be written?`,
 o:['Ask for a session of three hours at the start','Ask for one hour, and assume the role again before it ends','Ask for no duration, so that the session has no end','Raise the maximum session of the other role to 12 hours'],a:1,
 why:['A role that assumes a role is chaining. More than one hour is an error.','One hour is the most you can get, so a long job renews its credentials.','With no duration you get one hour, and then it ends.','Chaining ignores that setting.']}
]},
15:{
ask:`A user is signed in to your photo app and wants to upload a picture straight to S3. The app holds tokens from your user pool. S3 does not accept them. What is missing between the two?`,
read:`
<h2>A token is not a signature</h2>
<p>S3 wants a signed request, and signing needs AWS credentials. Your user has tokens. Something must take the token and give back credentials. That is a <b>Cognito identity pool</b>.</p>
<h2>The exchange</h2>
<ol><li>The user signs in to the user pool. The app gets tokens.</li>
<li>The app sends the <b>ID token</b> to the identity pool.</li>
<li>The identity pool checks it and picks an <b>IAM role</b>.</li>
<li>The app gets <b>temporary credentials</b> for that role: key ID, secret key and session token.</li>
<li>The app signs its S3 call with all three.</li></ol>
<p>In the normal flow, which AWS calls the enhanced flow, these credentials last one hour. The SDK makes two calls for you: <code>GetId</code>, then <code>GetCredentialsForIdentity</code>.</p>
<h2>The role decides what the user can do</h2>
<p>An identity pool can have two default roles:</p>
<table><thead><tr><th>Role</th><th>For</th><th>Give it</th></tr></thead><tbody>
<tr><td>Authenticated</td><td>Users who signed in</td><td>What the app needs</td></tr>
<tr><td>Unauthenticated</td><td>Guests, if you allow them</td><td>Very little</td></tr></tbody></table>
<p>A guest sends no token. This is how an app can show something from AWS before anyone signs in.</p>
<p>These are ordinary IAM roles. The permissions policy says what the user can do. The trust policy lets in <code>cognito-identity.amazonaws.com</code>, but only for <b>your</b> identity pool.</p>
<h2>One role, many users</h2>
<p>All signed-in users share one role. How does each get only their own folder? With a policy variable, as on Day 12. App users are not IAM users, so <code>aws:username</code> is empty. Use the user's identity ID:</p>
<pre>"Action": "s3:PutObject",
"Resource": "arn:aws:s3:::photos/\${cognito-identity.amazonaws.com:sub}/*"</pre>
<p>Careful: this <code>sub</code> is the ID in the <b>identity pool</b>. It is not the <code>sub</code> in the user pool's token.</p>
<h2>Do you need both pools?</h2>
<table><thead><tr><th>Your app needs</th><th>Use</th></tr></thead><tbody>
<tr><td>Sign-in, and calls to your own API</td><td>User pool</td></tr>
<tr><td>Direct calls to S3 or DynamoDB from the app</td><td>Identity pool</td></tr>
<tr><td>Sign-in, then direct calls to AWS</td><td>Both, in this order</td></tr></tbody></table>
<p>The identity pool does not store passwords. It accepts proof from someone else: a user pool, Google, Apple, or a company login with SAML or OIDC.</p>
<details><summary>Stop and think: a signed-in user gets AccessDenied on an upload. Do you look in the user pool?</summary><p>No. The user has credentials, so the exchange worked. Look at the IAM role that the identity pool gave them.</p></details>`,
keep:`User pool: who are you, here are tokens. Identity pool: give me a token, here are temporary AWS credentials for a role.`,
src:[['Amazon Cognito identity pools','https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-identity.html'],['Identity pools authentication flow','https://docs.aws.amazon.com/cognito/latest/developerguide/authentication-flow.html'],['IAM roles for identity pools','https://docs.aws.amazon.com/cognito/latest/developerguide/iam-roles.html'],['Access AWS services after sign-in','https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-integrating-user-pools-with-identity-pools.html'],['S3 example policy with the Cognito identity ID','https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_examples_s3_cognito-bucket.html']],
test:[
{k:'write',skill:'2.1.1',q:`Without looking: what does a signed-in app send to an identity pool, what does it get back, and what decides which AWS calls the user can then make?`,
 model:`The app sends a token, for example the ID token from a user pool. It gets temporary AWS credentials: an access key ID, a secret key and a session token. They belong to an IAM role, and the permissions of that role decide what the user can do.`,
 points:['It sends a token from the sign-in, such as the ID token','It gets temporary AWS credentials','They have three parts, with a session token','The IAM role decides what the user can do']},
{k:'pick',skill:'2.1.1',q:`A museum app loads pictures directly from S3 with the AWS SDK. Visitors must see them without an account. Members sign in and can also save notes to DynamoDB. How do visitors get credentials?`,
 o:['From one user pool account that all visitors share','From an IAM user with read access, built into the app','From an app client that was made without a client secret','From the identity pool, with a read-only guest role'],a:3,
 why:['That still gives tokens, not AWS credentials, and everybody would share one account.','Anyone can take the keys out of the app, and they do not expire.','An app client is used for sign-in. It does not give AWS credentials.','Guest access gives temporary credentials without a sign-in, for a role with very few rights.']},
{k:'pick',skill:'2.1.3',q:`A shop app lets guests browse and signed-in users upload reviews to S3. A user signs in without a problem, but the upload is denied. The app logs its identity: <code>assumed-role/shop-guest/...</code>. What is the most likely mistake?`,
 o:['The bucket has no policy that names the user','The app asked for credentials without the user\'s token','The user pool has no Lambda trigger for uploads','The credentials were made without a session token'],a:1,
 why:['In one account the role\'s own policy is enough. And the app is on the wrong role.','No token means guest. The name after assumed-role shows which role you really have.','Triggers run at sign-up and sign-in. They do not decide about S3.','Then the call would be rejected as invalid, and the identity could not be shown.']},
{k:'pick',skill:'2.1.2',from:'Day 12: policy variables',q:`All signed-in users of an app get the same role from an identity pool. Each user may write only to their own folder. Which Resource does that?`,
 o:['<code>arn:aws:s3:::notes/\${cognito-identity.amazonaws.com:sub}/*</code>','<code>arn:aws:s3:::notes/\${cognito-identity.amazonaws.com:aud}/*</code>','<code>arn:aws:s3:::notes/\${aws:username}/*</code>','<code>arn:aws:s3:::notes/users/*</code>'],a:0,
 why:['sub is the identity ID, and it is different for every user.','aud is the ID of the identity pool. It is the same for everybody, so they all share one folder.','Only IAM users have a user name. Here the blank stays empty and nothing matches.','Every user can write to every folder under users.']}
]},
16:{
ask:`A company has 3,000 employees in its own directory. Some of them need AWS. Nobody wants to create IAM users, and the directory will never hand over a password. How can AWS trust these people?`,
read:`
<h2>Let someone else check the login</h2>
<p><b>Federation</b> means that AWS does not check who you are. It trusts another system that does. That system is the <b>identity provider</b>, IdP: a company directory, Google, or GitHub.</p>
<p>The person signs in there, as always. The provider hands out a signed proof. AWS accepts the proof and gives temporary credentials for a role. No IAM user is needed, and AWS never sees the password.</p>
<h2>Two languages for the proof</h2>
<table><thead><tr><th></th><th>SAML 2.0</th><th>Web identity (OIDC)</th></tr></thead><tbody>
<tr><td>Typical provider</td><td>Company directory, such as AD FS</td><td>Google, GitHub Actions</td></tr>
<tr><td>The proof is</td><td>An assertion, in XML</td><td>A token, a JWT</td></tr>
<tr><td>STS call</td><td><code>AssumeRoleWithSAML</code></td><td><code>AssumeRoleWithWebIdentity</code></td></tr></tbody></table>
<p>These two calls are special: you need <b>no AWS credentials</b> to make them. The proof takes their place. Plain <code>AssumeRole</code> is for callers who already have credentials.</p>
<h2>What you set up once</h2>
<ol><li>In IAM, create an <b>identity provider</b>. It tells AWS whose proofs to believe.</li>
<li>Create a role. Its <b>trust policy</b> names that provider as <code>Federated</code>.</li></ol>
<pre>"Principal": { "Federated":
  "arn:aws:iam::111122223333:oidc-provider/token.actions.githubusercontent.com" },
"Action": "sts:AssumeRoleWithWebIdentity",
"Condition": { "StringEquals": {
  "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
  "token.actions.githubusercontent.com:sub":
    "repo:my-org/shop:ref:refs/heads/main" } }</pre>
<p>Read the condition. GitHub signs tokens for everybody who uses GitHub. Without <code>sub</code>, a stranger's repository could ask for your role. So you name your own repository and branch.</p>
<h2>How long it lasts</h2>
<p>One hour if you say nothing, or longer, up to the role's maximum session. The caller had no role before, so this is not role chaining. If that session then assumes a <b>second</b> role, it is.</p>
<h2>Which service for whom</h2>
<table><thead><tr><th>Who needs access</th><th>Use</th></tr></thead><tbody>
<tr><td>Employees, in many AWS accounts</td><td>IAM Identity Center</td></tr>
<tr><td>A pipeline outside AWS, such as GitHub Actions</td><td>IAM with an OIDC provider</td></tr>
<tr><td>Customers of your app</td><td>Cognito</td></tr></tbody></table>
<p>Cognito uses the same idea inside. On Day 15, the identity pool called <code>AssumeRoleWithWebIdentity</code> for you.</p>
<details><summary>Stop and think: an employee leaves the company. What must you change in AWS?</summary><p>Nothing. Their account in the directory is closed, so there is no new proof and no new session. A session that is already open ends by itself.</p></details>`,
keep:`The provider checks the login and signs a proof. STS swaps the proof for a role: SAML for company logins, web identity for OIDC tokens.`,
src:[['Identity providers and federation','https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers.html'],['SAML 2.0 federation','https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers_saml.html'],['OIDC federation','https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers_oidc.html'],['AssumeRoleWithWebIdentity','https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRoleWithWebIdentity.html'],['AssumeRoleWithSAML','https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRoleWithSAML.html'],['Role for an OIDC provider, with GitHub','https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-idp_oidc.html']],
test:[
{k:'write',skill:'2.1.1',q:`Without looking: explain federation in your own words. Who checks the login, what does AWS receive, what does it give back, and which policy must name the provider?`,
 model:`An identity provider outside AWS checks the login. AWS receives a signed proof, a SAML assertion or an OIDC token. STS gives back temporary credentials for a role. The trust policy of that role must name the provider.`,
 points:['The identity provider checks the login, not AWS','AWS receives a signed proof (assertion or token)','It gives temporary credentials for a role','The role\'s trust policy names the provider']},
{k:'pick',skill:'2.1.1',q:`A GitHub Actions workflow deploys to AWS with an access key that is stored as a GitHub secret. Security wants no long-term AWS keys outside AWS. What should replace the key?`,
 o:['A role that trusts GitHub\'s OIDC provider for this repository','A Cognito user pool with one user for the workflow','A new IAM user whose key is rotated every week','A session token that is stored next to the key'],a:0,
 why:['The workflow shows a GitHub token and gets temporary credentials for the role. Nothing is stored.','A user pool gives tokens for your app, not AWS credentials.','A key that changes is still a long-term key outside AWS.','A session token belongs to temporary credentials. It cannot be added to a long-term key.']},
{k:'pick',skill:'2.1.1',q:`Employees use a desktop tool that must write to S3. The company directory speaks SAML and has already given the tool an assertion for the user. The tool has no AWS credentials. Which call does it make next?`,
 o:['<code>AssumeRole</code>','<code>GetSessionToken</code>','<code>AssumeRoleWithSAML</code>','<code>AssumeRoleWithWebIdentity</code>'],a:2,
 why:['It must be signed with AWS credentials, and the tool has none.','This is for an IAM user who already has keys.','It takes the assertion as proof and needs no AWS credentials.','It takes an OIDC token, not a SAML assertion.']},
{k:'pick',skill:'2.1.7',from:'Day 3: role chaining',q:`A pipeline uses its GitHub token to get role <code>build</code> for 2 hours. With those credentials it assumes role <code>release</code>, also for 2 hours. Both roles have a maximum session of 4 hours. What happens?`,
 o:['Both calls work, because 2 is less than 4','The first call works and the second fails','The first call fails, and so nothing else runs','Both calls work, but the second session is cut to 1 hour'],a:1,
 why:['That is true for the first call only. The second one is role to role.','The first caller had no role, so the role\'s maximum counts. The second call is chaining, and more than one hour is an error.','A token is not a role. The first call may use the full maximum of the role.','AWS does not shorten the session. It refuses the call.']}
]},
17:{
ask:`Your function opens a database connection. Some requests take 900 ms and most take 40 ms, with the same code and the same input. What is different about the slow ones?`,
read:`
<h2>Your code needs a place to run</h2>
<p>Before Lambda can run your function, it prepares an <b>execution environment</b>: a small, isolated place with your code, the runtime and your settings. This costs time, so Lambda keeps the environment and uses it again.</p>
<p>So there are two phases:</p>
<table><thead><tr><th>Phase</th><th>What runs</th><th>How often</th></tr></thead><tbody>
<tr><td><b>Init</b></td><td>Code <b>outside</b> the handler</td><td>Once per environment</td></tr>
<tr><td><b>Invoke</b></td><td>The <b>handler</b></td><td>On every request</td></tr></tbody></table>
<p>A request that must wait for Init is a <b>cold start</b>. A request that finds a ready environment is a <b>warm start</b>. You also pay for the time of a cold start.</p>
<h2>Put the slow part outside</h2>
<pre>import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
const db = new DynamoDBClient({});       // Init: once

export const handler = async (event) =&gt; {
  const orderId = event.orderId;         // Invoke: every time
  // ... use db
};</pre>
<p>SDK clients, database connections and settings go outside. Everything that belongs to one request stays inside.</p>
<h2>What stays between two requests</h2>
<p>After a request, Lambda freezes the environment. When the next request comes, it wakes up as it was:</p>
<ul><li>variables outside the handler keep their values</li>
<li>files in <code>/tmp</code> are still there</li></ul>
<p>This is useful for a cache and dangerous for user data. If you keep one user's data in a variable outside the handler, the next user may get it.</p>
<h2>What you cannot count on</h2>
<ol><li><b>It may be a different environment.</b> One environment works on one request at a time. Five requests at once need five environments, and they share no memory.</li>
<li><b>It will end.</b> Lambda closes environments every few hours, even busy ones.</li></ol>
<p>So the cache is a bonus. The code must also work when it is empty. Anything you need to keep goes into DynamoDB, S3 or another store.</p>
<h2>If Init is slow</h2>
<p>Init has a limit of 10 seconds. Import only what you need, because a big package makes it slower. If users must never wait for a cold start, <b>provisioned concurrency</b> keeps a number of environments ready before the requests come.</p>
<details><summary>Stop and think: you open the connection inside the handler. The code is correct. What does it cost you?</summary><p>Every request opens a new connection, also the warm ones. All requests are slow, not only the first.</p></details>`,
keep:`Outside the handler: once per environment. Inside: every request. Reuse is a bonus, never a promise.`,
src:[['Execution environment lifecycle','https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtime-environment.html'],['Best practices for Lambda functions','https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html'],['Lambda function scaling','https://docs.aws.amazon.com/lambda/latest/dg/lambda-concurrency.html']],
test:[
{k:'write',skill:'1.2.2',q:`Without looking: which code runs in the Init phase and which in the Invoke phase? Name one thing you put outside the handler, and one thing you must never keep there.`,
 model:`Code outside the handler runs in Init, once per environment. The handler runs in Invoke, on every request. An SDK client or a database connection goes outside. Data of one user or one request must not be kept there, because the next request can see it.`,
 points:['Init: code outside the handler, once per environment','Invoke: the handler, on every request','Outside: an SDK client or a connection','Never outside: data of one user or request']},
{k:'pick',skill:'1.2.2',q:`A function has <code>let count = 0</code> outside the handler and adds 1 on every request. During a busy minute the log shows 1, 2, 3, 1, 4, 2, 5. Why does it not simply count up?`,
 o:['Lambda sets variables back to zero from time to time','The log does not show the requests in their real order','Several environments run at once, each with its own count','The handler must be async before it can change a variable'],a:2,
 why:['Lambda does not reset one variable. An environment lives or ends as a whole.','Order alone does not explain why 1 and 2 appear twice.','Each environment has its own memory. Here two of them are counting.','Async has nothing to do with it.']},
{k:'pick',skill:'4.3.2',q:`A shop function has <code>const cart = []</code> at the top of the file. The handler adds the items of the request and returns the cart. Now and then a customer sees items from somebody else. What is the right fix?`,
 o:['Create the cart inside the handler','Keep the cart in a file in <code>/tmp</code>','Turn on provisioned concurrency','Encrypt the cart with a KMS key'],a:0,
 why:['Then each request starts with its own empty cart.','Files in /tmp also stay for the next request.','More ready environments are still used again for other customers.','The function would decrypt it and return the same wrong items.']},
{k:'pick',skill:'2.1.7',from:'Day 3: one-hour sessions',q:`A function assumes a role in another account outside the handler and keeps the credentials in a variable. It works well after a deployment. Later, some environments get expired token errors, and new environments work. Why?`,
 o:['The execution role lost its permission to assume the role','The other account blocks a caller that comes back too often','Lambda deletes variables while an environment is frozen','The session ended, but Init does not run a second time'],a:3,
 why:['Then new environments would fail too.','Nothing here limits how often you call. The error says the token is expired.','Variables outside the handler keep their values. That is the reason for this error.','The session lasts an hour at most, and the environment can live longer. The code must renew the credentials before they expire.']}
]},
18:{
ask:`You double the memory of a function. You expect the bill to double. At the end of the month it is lower. How can that be?`,
read:`
<h2>One setting for two things</h2>
<p>Lambda has no setting for CPU. You choose <b>memory</b>, and CPU comes with it, in proportion. Twice the memory means twice the CPU.</p>
<ul><li>You can choose from <b>128 MB to 10,240 MB</b>, in steps of 1 MB.</li>
<li>The default is 128 MB, the smallest.</li>
<li>At <b>1,769 MB</b> a function has the power of one full vCPU.</li></ul>
<p>So a function can need more memory for two reasons: it runs out of memory, or it is too slow.</p>
<h2>How the price works</h2>
<p>You pay for each request, and for <b>memory × time</b>. The unit is the GB-second: one gigabyte for one second.</p>
<p>More memory makes each second more expensive. But if the function finishes sooner, you pay for fewer seconds. Look at a function that resizes pictures. The numbers are an example:</p>
<table><thead><tr><th>Memory</th><th>Time</th><th>GB × seconds</th></tr></thead><tbody>
<tr><td>512 MB</td><td>8.0 s</td><td>0.5 × 8.0 = 4.0</td></tr>
<tr><td>1,024 MB</td><td>3.6 s</td><td>1 × 3.6 = <b>3.6</b></td></tr>
<tr><td>2,048 MB</td><td>2.4 s</td><td>2 × 2.4 = 4.8</td></tr></tbody></table>
<p>With 1,024 MB it is faster <b>and</b> cheaper. The rule: if you double the memory and the time falls by more than half, you pay less. If it falls by exactly half, you pay the same and your users wait half as long.</p>
<h2>When it does not help</h2>
<p>CPU only helps code that <b>works</b>. A function that waits three seconds for an answer from another service still waits three seconds with more memory. You just pay more for the waiting.</p>
<h2>How to find the right number</h2>
<ol><li>Look at the <code>REPORT</code> line in the log. It shows <code>Memory Size</code>, <code>Max Memory Used</code> and <code>Duration</code>.</li>
<li>Max Memory Used close to Memory Size: raise the memory before it fails.</li>
<li>Far below, but slow: the function may still need CPU. Try more memory and measure.</li></ol>
<p>Do not guess. Run the same event with several sizes and compare time and cost. The open source tool <b>AWS Lambda Power Tuning</b> does this for you. AWS Compute Optimizer can also recommend a size.</p>
<pre>aws lambda update-function-configuration \\
  --function-name resize --memory-size 1024</pre>
<details><summary>Stop and think: Max Memory Used is 90 MB of 512 MB. Should you go down to 128 MB to save money?</summary><p>Not without a test. You would also take away three quarters of the CPU. The function may run so much longer that it costs the same or more.</p></details>`,
keep:`Memory is also the CPU setting. You pay memory × time, so faster can be cheaper. Waiting does not get faster.`,
src:[['Configure function memory','https://docs.aws.amazon.com/lambda/latest/dg/configuration-memory.html'],['Best practices for Lambda functions','https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html'],['Lambda quotas','https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html'],['What is Lambda: pricing model','https://docs.aws.amazon.com/lambda/latest/dg/welcome.html']],
test:[
{k:'write',skill:'4.3.2',q:`Without looking: what else do you get when you raise a function's memory, how is the running time paid for, and when does more memory not make a function faster?`,
 model:`You also get more CPU, in proportion to the memory. You pay for memory multiplied by time, in GB-seconds. It does not help a function that mostly waits, for example for an answer from another service.`,
 points:['More CPU, in proportion','You pay memory × time (GB-seconds)','It does not help when the function mostly waits']},
{k:'pick',skill:'4.3.2',q:`You run the same event with four memory sizes and write down the time: 256 MB takes 10 s, 512 MB takes 4.4 s, 1,024 MB takes 2.5 s, 2,048 MB takes 1.6 s. Which size has the lowest cost for running time?`,
 o:['256 MB','512 MB','1,024 MB','2,048 MB'],a:1,
 why:['0.25 × 10 = 2.5 GB-seconds. The lowest memory is not the lowest cost.','0.5 × 4.4 = 2.2 GB-seconds, the lowest of the four.','1 × 2.5 = 2.5 GB-seconds. It is faster, but it costs more than 512 MB.','2 × 1.6 = 3.2 GB-seconds. The fastest, and the most expensive.']},
{k:'pick',skill:'4.3.2',q:`A function sends one request to a partner's API, waits about four seconds for the answer, and returns it. It uses almost no CPU. A colleague raises the memory from 256 MB to 1,024 MB. What do you expect?`,
 o:['About one second, for the same cost','About one second, for a lower cost','About four seconds, for the same cost','About four seconds, for a higher cost'],a:3,
 why:['More CPU cannot make the partner answer faster.','The time does not fall, so there is nothing to save.','The time stays the same, but each second now costs four times as much.','The function waits as long as before, with four times the memory.']},
{k:'pick',skill:'2.1.6',from:'Day 7: permissions boundary',q:`A developer's role allows <code>lambda:*</code>. Its permissions boundary allows <code>lambda:GetFunction</code>, <code>lambda:InvokeFunction</code> and all of CloudWatch Logs. Changing the memory with <code>update-function-configuration</code> is denied. No policy has a Deny. Which change lets it through?`,
 o:['Allow lambda:UpdateFunctionConfiguration in the boundary','Attach AdministratorAccess to the developer\'s role','Allow the action in a session policy when the role is assumed','Allow the action in the execution role of the function'],a:0,
 why:['The role already gives the action, but the ceiling is too low. Both must allow it.','The role already has every Lambda action. A higher grant does not lift the ceiling.','A session policy is one more limit. It cannot add anything.','That role is for the code in the function. The developer makes this call.']}
]},
19:{
ask:`A customer clicks "Create report" and gets an error after 29 seconds. In the function's log, the same request finished without an error after 40 seconds. Who gave up?`,
read:`
<h2>Every function has a time limit</h2>
<p>The <b>timeout</b> is the longest time one request may run. When it is reached, Lambda stops the code where it is. There is no warning, and what was half done stays half done. The log says:</p>
<pre>Task timed out after 3.00 seconds</pre>
<table><thead><tr><th>Setting</th><th>Value</th></tr></thead><tbody>
<tr><td>Default</td><td><b>3 seconds</b></td></tr>
<tr><td>Maximum</td><td><b>30 minutes</b> (1,800 seconds)</td></tr></tbody></table>
<p>The default is short. A function that calls another service often needs more.</p>
<p>Careful with older material: for years the maximum was <b>15 minutes</b>, and many courses and practice questions still say so. If a question offers 15 but not 30, it was written for the old limit.</p>
<h2>Who sees the error</h2>
<table><thead><tr><th>How it was called</th><th>What happens after a timeout</th></tr></thead><tbody>
<tr><td>The caller waits for the answer</td><td>The caller gets the error and decides whether to try again</td></tr>
<tr><td>Nobody waits (asynchronous)</td><td>Lambda tries up to two more times by itself</td></tr></tbody></table>
<p>So the same event can run more than once. Lessons 23 to 25 come back to this.</p>
<h2>The caller can give up first</h2>
<p>A second clock runs on the caller's side, and it is often shorter:</p>
<table><thead><tr><th>Caller</th><th>Waits</th></tr></thead><tbody>
<tr><td>API Gateway REST API</td><td>29 seconds by default</td></tr>
<tr><td>API Gateway HTTP API</td><td>30 seconds at most</td></tr>
<tr><td>Cognito user pool trigger</td><td>5 seconds</td></tr></tbody></table>
<p>This is the answer to the question. API Gateway stopped waiting and returned a <b>504</b>. The function did not know. It kept running to the end, and you paid for it. A higher function timeout changes nothing here.</p>
<p>For long work behind an API, do not let the customer wait. Accept the request, answer at once, and do the work in the background.</p>
<h2>How to choose the number</h2>
<ol><li>Measure with realistic data, also with the largest input.</li>
<li>Stay clearly above the normal time. If they are close, one slow day breaks it.</li>
<li>Do not just take the maximum. If something hangs, you pay until the limit.</li></ol>
<p>In Node.js, <code>context.getRemainingTimeInMillis()</code> tells your code how much time is left, so it can stop cleanly.</p>
<details><summary>Stop and think: a function does heavy calculations and times out. What can you change besides the timeout?</summary><p>The memory. More memory means more CPU, so the work can finish before the limit.</p></details>`,
keep:`3 seconds by default, 30 minutes at most. But the caller has its own clock: a REST API stops waiting after 29 seconds.`,
src:[['Configure function timeout','https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html'],['Response timeouts for synchronous callers','https://docs.aws.amazon.com/lambda/latest/dg/lambda-services.html'],['Lambda quotas','https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html'],['Retry behaviour','https://docs.aws.amazon.com/lambda/latest/dg/invocation-retries.html'],['Gateway responses: 504','https://docs.aws.amazon.com/apigateway/latest/developerguide/supported-gateway-response-types.html'],['Node.js context object','https://docs.aws.amazon.com/lambda/latest/dg/nodejs-context.html']],
test:[
{k:'write',skill:'1.2.2',q:`Without looking: what are the default and the maximum timeout of a function, and what happens after a timeout if the caller was waiting, and if nobody was waiting?`,
 model:`The default is 3 seconds and the maximum is 30 minutes. If the caller was waiting, it gets the error and must decide whether to try again. If the call was asynchronous, Lambda tries up to two more times.`,
 points:['Default: 3 seconds','Maximum: 30 minutes (older material says 15)','Caller waiting: it gets the error','Asynchronous: Lambda tries up to two more times']},
{k:'pick',skill:'1.2.2',q:`A new function calls a weather service. In a quick test it works. The next day the weather service needs five seconds for an answer, and every call to the function fails. Nobody changed any setting since the function was created. What is the first fix?`,
 o:['Raise the memory, so that the answer comes faster','Move the call to the weather service outside the handler','Raise the function timeout above the 3-second default','Give the execution role access to the weather service'],a:2,
 why:['The function is waiting, not working. More CPU does not shorten that.','Then it would run only once per environment, and the data would get old.','Five seconds is more than the default. The limit must be clearly above the normal time.','A missing permission would have failed in the first test too.']},
{k:'pick',skill:'1.2.2',q:`A Cognito user pool calls your pre sign-up function. It looks the user up in a slow system and needs eight seconds. The function timeout is 30 seconds. New users see an error at sign-up. What solves it?`,
 o:['Make the function answer within 5 seconds','Raise the function timeout to 60 seconds','Let the app call the user pool again after an error','Raise the timeout of the slow system to 30 seconds'],a:0,
 why:['Cognito waits 5 seconds for a trigger. Only a faster answer helps.','The function is not the one that gives up. Cognito is.','The next try takes eight seconds as well.','That gives the slow system more time, but Cognito still waits only 5 seconds.']},
{k:'pick',skill:'2.1.6',from:'Day 6: one Allow or two',q:`The function <code>report</code> is in account 2222. Its function policy allows two roles to invoke it: <code>web</code> in account 2222 and <code>partner</code> in account 1111. Neither role has a policy of its own that mentions Lambda. Who can invoke the function?`,
 o:['Both roles, because the function names them','Only <code>partner</code>, because it is in another account','Neither role, because both need their own Allow','Only <code>web</code>, because it is in the same account'],a:3,
 why:['That is enough for web. Across two accounts, the caller\'s side must allow it too.','It is the other way round. The other account needs two Allows, and there is only one.','In the same account, one Allow on either side is enough.','web has its one Allow. partner also needs an Allow for lambda:InvokeFunction in account 1111.']}
]},
20:{
ask:`The same function must write to the table <code>orders-dev</code> in one place and to <code>orders-prod</code> in the other. You do not want two versions of the code. Where do you put the name of the table?`,
read:`
<h2>Keep the code the same, change the setting</h2>
<p>An <b>environment variable</b> is a name and a text value that you store with the function, outside the code. The code reads the value when it runs.</p>
<pre>const TABLE = process.env.TABLE_NAME;   // Node.js
TABLE = os.environ["TABLE_NAME"]        # Python</pre>
<p>You deploy the same package twice. The dev function has <code>TABLE_NAME=orders-dev</code>, and the prod function has <code>TABLE_NAME=orders-prod</code>. What you tested is exactly what runs in prod.</p>
<p>Good uses: table and bucket names, a log level, the address of another service.</p>
<h2>Three rules</h2>
<ul><li>All variables together may be <b>4 KB</b> at most.</li>
<li>A value is plain text. Lambda does not fill in anything inside it.</li>
<li>Some names are <b>reserved</b>. Lambda sets them, and you cannot. Examples are <code>AWS_REGION</code>, <code>AWS_ACCESS_KEY_ID</code>, <code>AWS_SECRET_ACCESS_KEY</code> and <code>AWS_SESSION_TOKEN</code>.</li></ul>
<p>You know the last three. This is how the <b>execution role</b> reaches your code: Lambda puts its temporary credentials there, and the SDK finds them.</p>
<h2>The update trap</h2>
<p>This command looks as if it adds one variable:</p>
<pre>aws lambda update-function-configuration \\
  --function-name orders \\
  --environment "Variables={LOG_LEVEL=debug}"</pre>
<p>It does not add. It <b>replaces the whole list</b>. If <code>TABLE_NAME</code> was there before, it is gone. Send all the values each time.</p>
<h2>A published version is locked</h2>
<p>When you publish a version of a function, Lambda takes a picture of its code <b>and</b> its settings, with the environment variables. You cannot change them in that version. You change <code>$LATEST</code>, the version you work on, and publish a new one.</p>
<h2>Not for secrets</h2>
<p>Lambda always encrypts the variables when it stores them. Still, people who can view the function's settings can normally read the values. For passwords and API keys, AWS recommends <b>Secrets Manager</b>. Put only the <b>name</b> of the secret in the variable. The code gets the value when it runs, and the execution role needs permission for that.</p>
<details><summary>Stop and think: you read <code>process.env.TABLE_NAME</code> outside the handler. How often does that line run?</summary><p>Once per environment, in the Init phase. The value does not change between requests, so this is the right place.</p></details>`,
keep:`Same code, different settings: 4 KB in total, no secrets. An update replaces the whole list, and a published version is locked.`,
src:[['Lambda environment variables','https://docs.aws.amazon.com/lambda/latest/dg/configuration-envvars.html'],['Securing environment variables','https://docs.aws.amazon.com/lambda/latest/dg/configuration-envvars-encryption.html'],['Function versions','https://docs.aws.amazon.com/lambda/latest/dg/configuration-versions.html']],
test:[
{k:'write',skill:'1.2.2',q:`Without looking: why do you use environment variables, how large can they be together, and where does a database password belong instead?`,
 model:`They keep settings outside the code, so the same code runs in dev and prod with different values. All of them together can be 4 KB. A password belongs in Secrets Manager, and the code reads it when it runs.`,
 points:['Same code, different settings for each place','4 KB for all of them together','A password belongs in Secrets Manager']},
{k:'pick',skill:'1.2.2',q:`A function has the variables <code>TABLE_NAME</code> and <code>BUCKET</code>. To find an error, someone runs <code>update-function-configuration --environment "Variables={LOG_LEVEL=debug}"</code>. Now every request fails, because the table name is undefined. Why?`,
 o:['The new variable took the last free place in the 4 KB','The command replaced the list, so the others are gone','Variables can be read again only after a new deployment','The log level debug hides the values of other variables'],a:1,
 why:['Three short values are far below 4 KB, and nothing is dropped to make room.','Variables is written as a whole. Values that you do not send are removed.','A change to the settings needs no new code.','A log level changes what is written to the log, not what the code can read.']},
{k:'pick',skill:'3.1.1',q:`Production runs the published version 7 of a function. Its variable <code>API_URL</code> must change. The code stays the same. What do you do?`,
 o:['Change the variable in version 7 and wait a minute','Change the code to hold the URL, and update version 7','Delete version 7 and publish it again with the same number','Change it in <code>$LATEST</code>, publish version 8, and use that'],a:3,
 why:['The settings of a published version are locked, with the variables.','The code of a published version is locked as well, and the URL does not belong there.','Lambda never uses a version number twice.','You can change only $LATEST. A new version holds the new value.']},
{k:'pick',skill:'2.1.3',from:'Day 1: credentials in the environment',q:`A function must write to a bucket in a partner's account. A developer wants to store the partner's access key in the function's variables as <code>AWS_ACCESS_KEY_ID</code> and <code>AWS_SECRET_ACCESS_KEY</code>. What do you tell them?`,
 o:['Lambda reserves these names. Assume a role in the partner\'s account','It works, if the variables are encrypted with a customer managed key','It works, but <code>AWS_SESSION_TOKEN</code> must be set to the partner\'s token','The SDK ignores these names in Lambda, so use other names for the key'],a:0,
 why:['Lambda fills them with the credentials of the execution role. For the other account, use a role and temporary credentials.','Encryption does not free the names. They stay reserved.','That name is reserved too, and a long-term key has no session token.','The SDK does read them. That is how it finds the execution role. And a long-term key does not belong in a variable.']}
]}
};
