# Misses

One line per missed checkpoint question, quiz question or challenge step: `- date | lesson | question`.
Spaced reviews are built from this file only (`review.html`). Each miss comes back about 2 days after its date, without hints.

- Recalled it in a review? Delete the line.
- Missed it again? Change the line's date to today.

## Misses
- 2026-12-14 | L1 | quiz Q3: An ECS service on Fargate pulls its image from ECR and writes logs fine, but the app's own S3 calls fail with AccessDenied. What should the developer change? (misread the question)
- 2026-12-14 | L1 | quiz Q4: Which THREE values must an application supply to sign AWS API requests with temporary credentials from AssumeRole? (chose console password instead of session token)
- 2026-12-14 | L1 | quiz Q5: A Lambda function uses its execution role to call AssumeRole with DurationSeconds=7200; the target role allows 12 hours. What happens? (missed role chaining)
- 2026-12-14 | L1 | quiz Q6: An explicit deny on sts:GetCallerIdentity is attached to a user. What happens when the user runs aws sts get-caller-identity? (thought the deny blocks it)
- 2026-12-15 | L2a | How do you tell a resource-based policy from an identity-based one? Give two examples of resource-based policies.
- 2026-12-15 | L2a | Which policy types can only restrict permissions and never grant them?
- 2026-12-15 | L2a | When is one Allow enough, and when do you need an Allow on both sides?
- 2026-12-15 | L2a | quiz l2a-q3: A developer reviews four policy documents in an account. Which of them is a resource-based policy?
- 2026-12-15 | L2a | quiz l2a-q4: A role has the AdministratorAccess managed policy attached. Its permissions boundary allows only s3:* and dynamodb:*. Code running as the role calls lambda:InvokeFunct…
- 2026-12-15 | C01 | Correctly predicted the direct 2-hour assume (succeeds as an IAM user; fails if I am already a role)
- 2026-12-15 | C01 | Exported all three credential values for hop and confirmed GetCallerIdentity still works
- 2026-12-15 | C01 | hop → target: 2 hours failed, 1 hour succeeded
- 2026-12-15 | C01 | Unset variables; deleted inline policies, then both roles
- 2026-12-26 | D01 | A container on ECS has a task role with the right permissions. Someone also left AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY in the container's environment after a test. Which credentials does the SDK use?
- 2026-12-26 | D02 | A policy with "Effect": "Deny", "Action": "sts:*", "Resource": "*" is attached to a role. Code running as that role calls GetCallerIdentity, then AssumeRole on another role. What happens?
- 2026-12-26 | D02 | The output shows arn:aws:sts::111122223333:assumed-role/orders-api/i-0abc. A call was denied. Where do you look for the missing permission?
- 2026-12-27 | D04 | The same app uses its task role to assume a role in another account, with DurationSeconds=10800. The target role has a maximum of 6 hours. What happens?
- 2026-12-27 | D06 | A Lambda function in account 1111 sends messages to an SQS queue in account 2222. Its execution role allows sqs:SendMessage on that queue. Every send is denied, and there is no Deny anywhere. What is missing?
- 2026-12-27 | D06 | Which of these policies contains a Principal element?

## Done
One line per finished lesson or challenge, even with zero misses: `- date | L2a` or `- date | C01`. This is how Claude knows what to prepare next.

- 2026-12-14 | L1
- 2026-12-26 | D01
- 2026-12-26 | D02
- 2026-12-27 | D03
- 2026-12-27 | D04
- 2026-12-27 | D05
- 2026-12-27 | D06
