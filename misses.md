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

## Done
One line per finished lesson or challenge, even with zero misses: `- date | L2a` or `- date | C01`. This is how Claude knows what to prepare next.

- 2026-12-14 | L1
