# AWS Developer Associate (DVA-C03) Resources

## Knowledge

### Official (highest trust)
- [Exam guide DVA-C03 (AWS docs)](https://docs.aws.amazon.com/aws-certification/latest/developer-associate-03/developer-associate-03.html)
  The source of truth for scope: 4 domains, 12 tasks, 72 skills. A verbatim local copy is in `reference/dva-c03-exam-guide.md`. Use for: deciding whether a topic is in scope.
- [Comparison of DVA-C02 and DVA-C03](https://docs.aws.amazon.com/aws-certification/latest/developer-associate-03/dva-03-comparison.html)
  What's new: AI-service security, AI dev tools, containers, presigned URLs. Use for: filtering out stale C02 material.
- [AWS Skill Builder: DVA-C03 Exam Prep Plan](https://skillbuilder.aws/category/exam-prep/developer-associate-DVA-C03)
  4-step plan, the free Official Practice Question Set, and the Official Practice Exam. Use for: the official question style, and the final readiness check in Week 8.
- [Certification page](https://aws.amazon.com/certification/certified-developer-associate/)
  Format, price ($150), booking. Use for: booking the exam.
- AWS developer guides (primary sources cited in lessons):
  - [Lambda](https://docs.aws.amazon.com/lambda/latest/dg/), [DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/), [API Gateway](https://docs.aws.amazon.com/apigateway/latest/developerguide/). Use for: Domain 1.
  - [IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/), [STS](https://docs.aws.amazon.com/STS/latest/APIReference/), [KMS](https://docs.aws.amazon.com/kms/latest/developerguide/), [Cognito](https://docs.aws.amazon.com/cognito/latest/developerguide/), [Bedrock (Guardrails)](https://docs.aws.amazon.com/bedrock/latest/userguide/). Use for: Domain 2.
  - [SAM](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/), [CodeDeploy](https://docs.aws.amazon.com/codedeploy/latest/userguide/), [CodePipeline](https://docs.aws.amazon.com/codepipeline/latest/userguide/), [ECR](https://docs.aws.amazon.com/AmazonECR/latest/userguide/), [ECS](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/). Use for: Domain 3.
  - [CloudWatch](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/), [X-Ray](https://docs.aws.amazon.com/xray/latest/devguide/). Use for: Domain 4.
  - [AWS SDKs and Tools Reference Guide](https://docs.aws.amazon.com/sdkref/latest/guide/) and [AWS CLI User Guide](https://docs.aws.amazon.com/cli/latest/userguide/). Use for: credentials and programmatic access.
- [Kiro docs](https://kiro.dev/docs/)
  AWS's AI IDE (spec-driven development, agent hooks), named in scope. Use for: the AI-assisted development skills (1.1.9, 3.2.5, 3.3.9, 4.1.5, 4.3.6).

### Courses and practice exams (third-party, high reputation)
- [Stephane Maarek & Abhishek Singh: DVA-C03 Practice Exams (Udemy)](https://www.udemy.com/course/aws-certified-developer-associate-practice-tests-dva-c01)
  Confirmed rebuilt for DVA-C03 (Dec 2026): 6 tests, 390 questions. Use for: external mock exams after our in-house mocks, Weeks 7–8.
- [Tutorials Dojo DVA-C03 practice exams](https://portal.tutorialsdojo.com/courses/aws-certified-developer-associate-practice-exams/)
  Detailed explanations, widely trusted. Its free study path page has two factual errors (it says 10 unscored questions; the official number is 15). Use for: a second external question bank.
- [Stephane Maarek: Ultimate AWS Certified Developer Associate (Udemy video)](https://www.udemy.com/course/aws-certified-developer-associate-dva-c01/)
  The standard video course. Its title still says C02, so check its update notes for C03 lectures. Use for: video walkthroughs per service, if video helps.
- [learn.cantrill.io: DVA-C03 (James Lee)](https://learn.cantrill.io/p/aws-certified-developer-associate-dva-c03)
  Deep, fundamentals-first video course. May still be in development. Use for: optional deeper understanding.

## Wisdom (Communities)
- [r/AWSCertifications](https://www.reddit.com/r/AWSCertifications/)
  Large, active community. Pass reports and exam-day experience. Use for: recent DVA-C03 exam feedback and tips (C03 reports are still sparse).
- [AWS re:Post](https://repost.aws/)
  AWS-run Q&A, answered by AWS staff and experts. Use for: specific service behaviour questions.
- [AWS Builder Center](https://builder.aws.com/)
  AWS-hosted community articles. Use for: hands-on project ideas and C02→C03 change write-ups.

## Gaps
- Not yet confirmed whether the DVA-C03 **Official Practice Exam** (Skill Builder) is live. Check before Week 8.
- Few vetted resources yet for the new AI-security and AI-tooling skills (Task 2.3, Kiro). Lessons rely on the Bedrock and Kiro docs directly.

## Avoid
- "Dump" sites (for example PassCertHub, CertifyCerts). Using them violates the AWS Certification Program Agreement and can get your certification revoked.
