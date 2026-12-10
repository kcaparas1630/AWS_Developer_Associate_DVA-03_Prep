# AWS Certified Developer – Associate (DVA-C03): Exam Guide and Study Resources

Research date: 2026-12-10.

**How sources are marked**
- **[OFFICIAL]**: taken from AWS sources: the exam guide on docs.aws.amazon.com and the certification page on aws.amazon.com. Wording is kept verbatim apart from formatting.
- **[THIRD-PARTY]**: from non-AWS or community sources. These are useful but not authoritative.

Primary official sources (fetched 2026-12-10):
- Exam guide (HTML): https://docs.aws.amazon.com/aws-certification/latest/developer-associate-03/developer-associate-03.html
- Exam guide (Markdown): https://docs.aws.amazon.com/aws-certification/latest/developer-associate-03/developer-associate-03.md
- Exam guide (PDF): https://docs.aws.amazon.com/pdfs/aws-certification/latest/developer-associate-03/developer-associate-03.pdf
- Domain pages: `.../developer-associate-03-domain1.html` through `-domain4.html`
- Other sub-pages: `dva-03-in-scope-services`, `dva-03-out-of-scope-services`, `dva-03-technologies-concepts`, `dva-03-service-mentions`, `dva-03-comparison` (same base path)
- Certification landing page: https://aws.amazon.com/certification/certified-developer-associate/

---

## 1. Key dates [OFFICIAL]

- "Registration for the updated version of the exam (DVA-C03) opened on October 27, 2026. The last day to take the current version of the exam (DVA-C02) is November 30, 2026." (exam guide note)
- The comparison page says DVA-C02 was "in use until November 30, 2026" and DVA-C03 is "in use beginning December 1, 2026".
- **As of today (2026-12-10), DVA-C03 is the only version you can take.**

## 2. Exam format [OFFICIAL]

| Item | Value | Source |
|---|---|---|
| Category | Associate | Certification page |
| Duration | 130 minutes | Certification page |
| Questions | 65 total: "50 questions that affect your score" plus "15 unscored questions" (unscored questions are not identified) | Exam guide and certification page |
| Question types | **Multiple choice**: "one correct response and three incorrect responses (distractors)". **Multiple response**: "two or more correct responses out of five or more response options. You must select all the correct responses to receive credit." | Exam guide |
| Guessing | "Unanswered questions are scored as incorrect; there is no penalty for guessing." | Exam guide |
| Scoring | Pass/fail. Scaled score 100–1,000. **Minimum passing score is 720.** Compensatory scoring model: you do not need to pass each section, only the overall exam. | Exam guide |
| Cost | 150 USD (see https://aws.amazon.com/certification/policies/before-testing/ for foreign exchange and taxes) | Certification page |
| Delivery | Pearson VUE testing center or online proctored exam | Certification page |
| Languages | English, Japanese, Korean, Portuguese (Brazil), Simplified Chinese, Spanish (Latin America) | Certification page |
| Validity | 3 years. You can recertify by passing the latest version of this exam or by earning DevOps Engineer – Professional. | Certification page |
| Discount | 50% off your next AWS Certification exam once you hold one AWS Certification | Certification page |
| Service names | The exam uses short service names (for example, "Amazon SNS"). The in-exam Help button lists full names. List: https://aws.amazon.com/certification/policies/general-information/ | Exam guide ("Mentions of AWS Services on the Exam") |

Note on the "Mentions" page [OFFICIAL]: "Not every abbreviation is fully spelled out on the exam or available in the Help feature. The official full name for some AWS services includes an abbreviation that is never expanded (for example, Amazon API Gateway, Amazon EMR). The exam also might contain other abbreviations that the target audience is expected to know."

## 3. Introduction and target candidate [OFFICIAL]

The exam "validates a candidate's ability to demonstrate proficiency in developing, testing, deploying, and debugging AWS Cloud-based applications, including using AI-assisted development tools."

It also validates the ability to:
- Develop and optimize applications on AWS
- Use AI tools to develop applications
- Package and deploy applications by using continuous integration and continuous delivery (CI/CD) workflows
- Secure application code and data
- Identify and resolve application issues

**Target candidate:** "1 or more years of hands-on experience in developing and maintaining applications by using AWS services."

**Recommended general IT knowledge:**
- Proficiency in at least one high-level programming language
- Understanding of application lifecycle management
- Basic understanding of cloud-focused application development
- Experience in using application development tools, including AI tools
- Familiarity with AI-assisted development workflows

**Recommended AWS knowledge:**
- Develop and secure applications by using AWS service APIs, AWS CLI, and SDKs
- Use a CI/CD pipeline to deploy applications on AWS
- Use AI tools and services to support development, testing, and release of high-quality code
- Integrate managed AI services into applications

**Job tasks out of scope for the target candidate** (non-exhaustive):
- Design architectures (for example, distributed systems, microservices, database schemas and modeling)
- Design and create CI/CD pipelines
- Administer IAM users and groups
- Administer servers and operating systems
- Select foundation models (FMs), engineer AI prompts, and design Retrieval Augmented Generation (RAG) architectures
- Design AI safety frameworks, implement guardrails, and implement AI governance
- Design and create extract, transform, and load (ETL) pipelines
- Design AWS networking infrastructure

## 4. Content domains and weights [OFFICIAL]

| Domain | Weight (of scored content) | About how many of the 50 scored questions* |
|---|---|---|
| 1. Development with AWS Services | 30% | ~15 |
| 2. Security | 26% | ~13 |
| 3. Testing and Deployment | 22% | ~11 |
| 4. Troubleshooting and Optimization | 22% | ~11 |

*The question counts are my arithmetic (weight × 50 scored questions). AWS does not publish them.

"This guide does not provide a comprehensive list of the content on the exam."

---

## 5. Task statements and skills (complete, verbatim) [OFFICIAL]

### Content Domain 1: Development with AWS Services (30%)

#### Task 1.1: Develop code for applications that are hosted on AWS.
- Skill 1.1.1: Identify tightly coupled and loosely coupled systems, and use AWS services to decouple system components.
- Skill 1.1.2: Choose between synchronous and asynchronous patterns (for example, Amazon API Gateway synchronous invocation, Amazon SQS based asynchronous processing, Amazon EventBridge event-driven workflows).
- Skill 1.1.3: Create and maintain fault-tolerant and resilient applications (for example, by configuring retry with backoff, graceful degradation).
- Skill 1.1.4: Create, extend, and maintain APIs (for example, configure response/request transformations, by enforcing validation rules).
- Skill 1.1.5: Develop code that interacts with AWS services by using APIs and AWS SDKs.
- Skill 1.1.6: Manage streaming data by using AWS services.
- Skill 1.1.7: Serialize and deserialize data to integrate application code with AWS services.
- Skill 1.1.8: Implement event-driven patterns (for example, by using EventBridge, Amazon S3 Event Notifications, Amazon SQS, Amazon SNS).
- Skill 1.1.9: Use AI-assisted development tools to generate, review, and optimize code (for example, spec-driven code generation, automated code reviews, intelligent code completion, refactoring suggestions, security scanning).
- Skill 1.1.10: Integrate managed AWS AI services into applications.

#### Task 1.2: Develop code for AWS Lambda.
- Skill 1.2.1: Grant Lambda functions access to private resources in VPCs.
- Skill 1.2.2: Configure Lambda functions by defining environment variables and parameters (for example, memory, concurrency, timeout, runtime, handler, layers, extensions).
- Skill 1.2.3: Handle event lifecycles and errors (for example, by using Lambda destinations, dead-letter queues).
- Skill 1.2.4: Integrate Lambda functions with AWS services by using code, event source mappings, and destinations (for example, API Gateway, Amazon DynamoDB).

#### Task 1.3: Use data stores during application development.
- Skill 1.3.1: Manage data lifecycles (for example, by using Amazon S3 Lifecycle policies, TTL, retention periods).
- Skill 1.3.2: Choose AWS data stores (for example, Amazon ElastiCache, DynamoDB, Amazon S3, Amazon RDS) based on access patterns.
- Skill 1.3.3: Determine the appropriate caching solution based on data store selection.
- Skill 1.3.4: Configure DynamoDB to support applications (for example, by selecting high-cardinality partition keys, applying read consistency models, performing query and scan operations, by defining keys, attributes, and indexes).

### Content Domain 2: Security (26%)

#### Task 2.1: Implement authentication and authorization mechanisms for applications and AWS services.
- Skill 2.1.1: Implement identity federation.
- Skill 2.1.2: Implement access control (for example, fine-grained permissions, security tokens, MFA).
- Skill 2.1.3: Configure programmatic access to AWS.
- Skill 2.1.4: Use presigned URLs to provide secure, time-limited access (for example, by using Amazon S3 and Amazon CloudFront).
- Skill 2.1.5: Make authenticated calls to AWS services.
- Skill 2.1.6: Define permissions for IAM principals (for example, users, roles, services) and resources.
- Skill 2.1.7: Assume an IAM role.

#### Task 2.2: Implement encryption and manage sensitive data by using AWS services.
- Skill 2.2.1: Apply encryption at rest and in transit.
- Skill 2.2.2: Manage certificates by using AWS services (for example, AWS Certificate Manager, AWS Private CA).
- Skill 2.2.3: Select and apply client-side or server-side encryption.
- Skill 2.2.4: Use encryption keys to encrypt and decrypt data.
- Skill 2.2.5: Generate certificates and SSH keys for development purposes.
- Skill 2.2.6: Identify, mask, and limit access to sensitive data (for example, personally identifiable information [PII], protected health information [PHI]) by using AWS services.
- Skill 2.2.7: Use secret management services to secure sensitive data.

#### Task 2.3: Identify and mitigate security risks associated with using and integrating AI services into application development. (NEW in C03)
- Skill 2.3.1: Request and manage access to AI services.
- Skill 2.3.2: Use data privacy controls to transmit data to AI services (for example, by using VPC endpoints to establish private connectivity, ensuring that inputs and outputs are not used to train AI models).
- Skill 2.3.3: Filter and control AI model inputs and outputs (for example, by applying content filtering, sensitive information detection, PII/PHI redaction, denied topic policies, prompt injection and manipulation protection).
- Skill 2.3.4: Secure AI agent interactions (for example, by using tool-use authorization, session isolation, human-in-the-loop approval flows for sensitive actions).
- Skill 2.3.5: Protect sensitive content in monitoring logs during interactions with AI services.

### Content Domain 3: Testing and Deployment (22%)

#### Task 3.1: Prepare application artifacts to be deployed to AWS.
- Skill 3.1.1: Manage dependencies for code modules (for example, environment variables, configuration files, container images) within packages.
- Skill 3.1.2: Build and manage container images for deployment (for example, by using Amazon ECR, Docker files, container image tagging, lifecycle policies).
- Skill 3.1.3: Use code repositories in deployment environments.
- Skill 3.1.4: Manage environment-specific application configuration by using AWS services (for example, AWS AppConfig, AWS Systems Manager Parameter Store, AWS Secrets Manager, Amazon API Gateway, AWS Lambda).
- Skill 3.1.5: Use API Gateway features and resources (for example, stage-specific URLs, endpoints).

#### Task 3.2: Implement and automate application testing in AWS environments.
- Skill 3.2.1: Develop and validate tests (for example, by using AWS SAM, AWS CDK, AWS CloudFormation).
- Skill 3.2.2: Use mock APIs for external dependencies by using AWS services and tools (for example, API Gateway).
- Skill 3.2.3: Create application test events (for example, by using JSON payloads to test Lambda functions and API Gateway APIs).
- Skill 3.2.4: Create and configure application environments (for example, Lambda aliases, container image tags, AWS Amplify branches, AWS Copilot environments, API Gateway APIs).
- Skill 3.2.5: Use AWS AI tools to generate tests and automate repetitive testing workflows (for example, automated test execution, test result analysis, regression testing automation, test coverage).

#### Task 3.3: Deploy code by using AWS continuous integration and continuous delivery (CI/CD) services.
- Skill 3.3.1: Use Lambda deployment packaging methods to optimize deployment efficiency (for example, .zip files, container images, layers).
- Skill 3.3.2: Deploy containerized applications by using AWS container orchestration services (for example, Amazon ECS task definitions, Amazon EKS manifests, AWS Fargate launch types, rolling updates).
- Skill 3.3.3: Use infrastructure as code (IaC) templates (for example, CloudFormation templates, AWS SAM templates).
- Skill 3.3.4: Deploy application revisions to target environments by using AWS CodeDeploy.
- Skill 3.3.5: Use AWS CodePipeline to orchestrate CI/CD pipelines (for example, invoke pipelines from linked code repositories, orchestrate progression through multiple environments).
- Skill 3.3.6: Implement deployment strategies for application releases (for example, blue/green, canary, rolling).
- Skill 3.3.7: Implement automatic or manual rollback by using AWS services (for example, CloudFormation, CodeDeploy).
- Skill 3.3.8: Use source control features to manage application versions and releases (for example, labels, branches).
- Skill 3.3.9: Use AWS AI tools to support CI/CD workflows (for example, automated deployment approvals, environment provisioning, post-deployment validation).

### Content Domain 4: Troubleshooting and Optimization (22%)

#### Task 4.1: Assist in a root cause analysis.
- Skill 4.1.1: Debug application code and service integration issues to identify defects.
- Skill 4.1.2: Interpret application metrics, logs, and traces.
- Skill 4.1.3: Query logs to find relevant data.
- Skill 4.1.4: Troubleshoot deployment failures by using output logs.
- Skill 4.1.5: Use AWS AI tools to analyze errors and to generate troubleshooting suggestions.

#### Task 4.2: Apply logging, monitoring, and observability best practices.
- Skill 4.2.1: Implement effective logging strategies to record application behavior and state (for example, by using structured logging for application events and user actions).
- Skill 4.2.2: Implement code that emits custom metrics.
- Skill 4.2.3: Implement notification alerts for specific actions (for example, quota limits, deployment completions).
- Skill 4.2.4: Implement tracing by using AWS services and tools.
- Skill 4.2.5: Monitor workload health (for example, by using application health checks, liveness and readiness probes).

#### Task 4.3: Optimize applications by using AWS services and features.
- Skill 4.3.1: Apply concurrency concepts (for example, AWS Lambda provisioned concurrency, Amazon EC2 Auto Scaling, thread pool management, connection pooling).
- Skill 4.3.2: Optimize memory and compute power for an application.
- Skill 4.3.3: Optimize application messaging (for example, by using Amazon SQS queues, Amazon SNS fan-out patterns).
- Skill 4.3.4: Implement caching by using AWS services (for example, Amazon ElastiCache, Amazon DynamoDB Accelerator [DAX], Amazon CloudFront).
- Skill 4.3.5: Detect performance bottlenecks by using AWS services (for example, Amazon CloudWatch).
- Skill 4.3.6: Use AWS AI tools to identify optimization opportunities (for example, performance bottleneck detection, resource usage optimization, code efficiency improvement).

Totals: 12 tasks and 72 skills (D1: 18, D2: 19, D3: 19, D4: 16). These counts are my own, made from the lists above.

---

## 6. Technologies and concepts [OFFICIAL]

"This list is non-exhaustive and is subject to change. The order and placement of the items in this list is no indication of their relative weight or importance on the exam":
Analytics; Application integration; Compute; Containers; Database; Developer tools; ML and AI; Management and governance; Networking and content delivery; Security, identity, and compliance; Storage.

## 7. In-scope AWS services [OFFICIAL]

The list is "non-exhaustive and is subject to change".

- **Analytics:** Amazon Athena; Amazon Data Firehose; Amazon Kinesis; Amazon OpenSearch Service
- **Application Integration:** Amazon EventBridge; Amazon SNS; Amazon SQS; AWS Step Functions
- **Compute:** Amazon EC2; AWS Elastic Beanstalk; AWS Lambda
- **Containers:** Amazon ECR; Amazon ECS; Amazon EKS
- **Database:** Amazon Aurora; Amazon DynamoDB; Amazon ElastiCache; Amazon RDS
- **Developer Tools:** AWS Amplify; AWS CloudShell; AWS CodeArtifact; AWS CodeBuild; AWS CodeDeploy; AWS CodePipeline; AWS X-Ray
- **Machine Learning and Artificial Intelligence:** Amazon Bedrock; Amazon Bedrock AgentCore; Amazon Quick; Kiro
- **Management and Governance:** AWS AppConfig; AWS CDK; AWS CloudFormation; AWS CloudTrail; Amazon CloudWatch; Amazon CloudWatch Logs; AWS CLI; AWS SAM; AWS Systems Manager
- **Networking and Content Delivery:** Amazon API Gateway; Amazon CloudFront; Elastic Load Balancing (ELB); AWS PrivateLink; Amazon Route 53; Amazon VPC
- **Security, Identity, and Compliance:** AWS Certificate Manager (ACM); Amazon Cognito; AWS IAM; AWS KMS; AWS Private CA; AWS Secrets Manager; AWS STS; AWS WAF
- **Storage:** Amazon EBS; Amazon EFS; Amazon S3; Amazon S3 Glacier

Note: the skill bullets also name AWS Fargate (3.3.2), AWS Copilot (3.2.4), Amazon DynamoDB Accelerator (DAX) (4.3.4), Systems Manager Parameter Store (3.1.4), and EC2 Auto Scaling (4.3.1). These are features of or related to services on the list above. The in-scope list does not name them separately.

## 8. Out-of-scope AWS services [OFFICIAL]

The list is non-exhaustive.

- **Analytics:** Amazon Quick Sight
- **Business Applications:** Amazon Connect; Amazon WorkMail
- **End User Computing:** Amazon AppStream 2.0; Amazon WorkSpaces
- **Game Tech:** Amazon GameLift
- **Machine Learning and Artificial Intelligence:** Amazon Polly; Amazon Rekognition; Amazon SageMaker AI; Strands Agents
- **Management and Governance:** AWS Managed Services (AMS)
- **Media:** Amazon Elastic Transcoder
- **Migration and Transfer:** AWS Application Discovery Service; AWS Application Migration Service; AWS Transfer Family
- **Security, Identity, and Compliance:** AWS Shield Advanced; AWS Shield Standard
- **Storage:** AWS Snow Family; AWS Storage Gateway

---

## 9. Changes from DVA-C02 to DVA-C03 [OFFICIAL, from the "Comparison of DVA-C02 and DVA-C03" page]

### Domain weights
| DVA-C02 domain | DVA-C03 domain |
|---|---|
| Domain 1: Development with AWS Services (32%) | Domain 1: Development with AWS Services (30%) |
| Domain 2: Security (26%) | Domain 2: Security (26%) |
| Domain 3: Deployment (24%) | Domain 3: Testing and Deployment (22%) |
| Domain 4: Troubleshooting and Optimization (18%) | Domain 4: Troubleshooting and Optimization (22%) |

### Additions
- **New Task 2.3** (AI service security): the five skills listed in section 5.
- **Task 1.1:** AI-assisted development tools (spec-driven code generation, automated code reviews, intelligent code completion, refactoring suggestions, security scanning); integrating managed AWS AI services into applications.
- **Task 2.1:** presigned URLs (Amazon S3 and Amazon CloudFront).
- **Task 3.1:** building and managing container images (Amazon ECR, Docker files, image tagging, lifecycle policies).
- **Task 3.2:** AWS AI tools to generate tests and automate testing workflows.
- **Task 3.3:** deploying containerized apps (ECS task definitions, EKS manifests, Fargate launch types, rolling updates); AWS AI tools to support CI/CD workflows.
- **Task 4.1:** AWS AI tools to analyze errors and generate troubleshooting suggestions.
- **Task 4.3:** AWS AI tools to identify optimization opportunities.

### Content that moved
| What moved | From (DVA-C02) | To (DVA-C03) |
|---|---|---|
| Unit testing by using AWS SAM | Domain 1, Task 1.1 | Domain 3, Task 3.2 |
| AWS Lambda function performance tuning | Domain 1, Task 1.2 | Domain 4, Task 4.3 |
| Serialize and deserialize data | Domain 1, Task 1.3 | Domain 1, Task 1.1 |
| Amazon API Gateway stages and custom domains | Domain 3, Task 3.4 | Domain 3, Task 3.1 |
| IaC templates (CDK, AWS SAM, AWS CloudFormation) | Domain 3, Task 3.3 | Domain 3, Task 3.3 (as printed by AWS) |

### Structural consolidations
AWS says these "do not result in a decreased emphasis on essential skills".
| Area | DVA-C02 | DVA-C03 |
|---|---|---|
| DynamoDB | 4 skills (partition keys/design, consistency models, query vs scan, keys and indexing) | 1 comprehensive skill (1.3.4) |
| Encryption and sensitive data | Task 2.2 (6 skills) plus Task 2.3 (7 skills), 13 in total | Single Task 2.2, 7 skills |
| Testing | Task 3.2 (6) plus Task 3.3 (5), 11 in total | Single Task 3.2, 5 skills |
| Observability | 8 skills | 5 skills |
| Optimization | 9 skills | 6 skills |

### Unchanged
Format, question count, duration, passing score, and price match DVA-C02. AWS does not publish this as a side-by-side comparison. DVA-C02 had the same 65/50/15, 130 min, 720 and $150. The AWS Builder Center article says "Same format".

### Builder Center article summary [THIRD-PARTY: community article by an independent author on builder.aws.com, not official AWS content]
https://builder.aws.com/content/3LPYDxyYPTruvbLtV0ddsbeGZfk/dva-c02-vs-dva-c03-what-changes-in-aws-certified-developer-associate (published Oct 30, 2026). It agrees with the official comparison. Its reading:
- Domain 4 gains 4 points, which is the biggest shift.
- New topics are AI security, Bedrock/AgentCore, Kiro and containers.
- Services new to the scope include Data Firehose, CloudShell, CodeArtifact, AppConfig, Private CA, WAF, OpenSearch and Athena. This list is the author's. AWS does not publish a list of service additions.
- Suggested capstone project: API Gateway → Lambda → DynamoDB, then the same app in a container on Fargate.
- The author discloses that he sells a prep app.

---

## 10. Study resources

### 10.1 Official AWS [OFFICIAL]
| Resource | URL | Notes |
|---|---|---|
| Exam guide (HTML/MD/PDF) | see top of file | Use it as a checklist, skill by skill |
| Certification page | https://aws.amazon.com/certification/certified-developer-associate/ | Format, price, 4-step prep plan |
| Exam Prep Plan (Skill Builder, 4-step plan) | https://skillbuilder.aws/category/exam-prep/developer-associate-DVA-C03 | Linked from the cert page. Step 1 is the Official Practice Question Set. Step 2 is digital courses plus AWS Builder Labs, AWS Cloud Quest and AWS Jam. Step 3 is domain review, exam-style questions, flashcards, instructor walkthroughs and AWS SimuLearn. Step 4 is the Official Practice Exam. Some content needs a Skill Builder subscription. |
| Official Practice Question Set: DVA-C03 (English) | Skill Builder. Class Central listing: https://www.classcentral.com/course/aws-skill-builder-official-practice-question-set-aws-certified-developer-associate-dva-c03-english-576339 | 20 questions aligned to DVA-C03, free, with feedback on each answer (per the listing) |
| Official Practice Exam | Skill Builder (step 4 of the plan) | The cert page names it, but I could not confirm that a DVA-C03 version is live. Skill Builder pages failed to fetch. |
| AWS service names list | https://aws.amazon.com/certification/policies/general-information/ | Short names used on the exam |
| Exam pricing and policies | https://aws.amazon.com/certification/policies/before-testing/ | |
| Recertification | https://aws.amazon.com/certification/recertification/ | |
| AWS re:Post (community Q&A run by AWS) | https://repost.aws/ | Example DVA-C03 thread: https://repost.aws/questions/QU6NVO9X3wRHa8NybsjPemqA/ |

**Documentation to read** (suggested mapping to the skills, my own selection; the guide does not list docs):
- Lambda Developer Guide: https://docs.aws.amazon.com/lambda/latest/dg/ (1.2.x, 3.3.1, 4.3.1–4.3.2)
- DynamoDB Developer Guide: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/ (1.3.4, 4.3.4 DAX)
- API Gateway Developer Guide: https://docs.aws.amazon.com/apigateway/latest/developerguide/ (1.1.4, 3.1.5, 3.2.2)
- SQS, SNS, EventBridge, Step Functions and Kinesis developer guides (1.1.x, 4.3.3)
- IAM User Guide (policies and evaluation logic, roles, STS AssumeRole): https://docs.aws.amazon.com/IAM/latest/UserGuide/ (2.1.x)
- Cognito Developer Guide (user pools, identity pools, federation) (2.1.1)
- KMS Developer Guide (envelope encryption, GenerateDataKey): https://docs.aws.amazon.com/kms/latest/developerguide/ (2.2.x)
- Secrets Manager, Systems Manager Parameter Store, AppConfig (2.2.7, 3.1.4)
- S3 presigned URLs and CloudFront signed URLs/cookies (2.1.4)
- Amazon Bedrock User Guide, especially Guardrails (content filters, denied topics, sensitive information/PII filters, prompt attack filters), model access, VPC endpoints/PrivateLink, model invocation logging, and Agents/AgentCore (Identity, Gateway, session isolation): https://docs.aws.amazon.com/bedrock/latest/userguide/ (1.1.10, 2.3.x)
- Kiro docs (spec-driven development, agent hooks): https://kiro.dev/docs/ (1.1.9, 3.2.5, 3.3.9, 4.1.5, 4.3.6)
- SAM Developer Guide (sam local, sam build/deploy, sam remote test-event): https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/ (3.2.x, 3.3.3)
- CDK and CloudFormation user guides (3.2.1, 3.3.3, 3.3.7)
- CodeBuild (buildspec), CodeDeploy (appspec, deployment configurations, hooks, rollback) and CodePipeline user guides (3.3.x)
- ECR (lifecycle policies, tagging and immutability), ECS (task definitions, rolling/blue-green), EKS, Fargate (3.1.2, 3.3.2)
- CloudWatch (Logs Insights, Embedded Metric Format, alarms), X-Ray/ADOT tracing, CloudTrail (4.1–4.2)

**Whitepapers and guidance** (commonly recommended; AWS does not list them for C03): AWS Well-Architected Framework, including the Serverless Applications Lens; "Implementing Microservices on AWS"; "Practicing Continuous Integration and Continuous Delivery on AWS"; "Security Overview of AWS Lambda"; "Blue/Green Deployments on AWS".

### 10.2 Third-party courses and practice exams [THIRD-PARTY]
Status of each as of 2026-12-10:

| Resource | URL | DVA-C03 status |
|---|---|---|
| Stephane Maarek: *Ultimate AWS Certified Developer Associate* (Udemy video course) | https://www.udemy.com/course/aws-certified-developer-associate-dva-c01/ | **Partly confirmed.** The Udemy title still reads "Ultimate AWS Certified Developer Associate 2026 DVA-C02", and its update log on the page I fetched stops at the Feb 2023 C02 update. A third-party review site (onlinecourseing.com) says it was updated Nov 2026 and "adds C03 update lectures" while still naming C02 in the title. Check the course's update notes before buying. |
| Stephane Maarek and Abhishek Singh: *Practice Exams, AWS Certified Developer Associate DVA-C03* (Udemy) | https://www.udemy.com/course/aws-certified-developer-associate-practice-tests-dva-c01 | **Confirmed updated.** The course page says "Updated for DVA-C03 in December 2026: 6 practice tests, 390 questions rebuilt for the new exam, including the new generative AI topics." |
| Tutorials Dojo (Jon Bonso): DVA-C03 practice exams | Portal tag shows "AWS Certified Developer Associate DVA-C03 Practice Exams 2026 ... fully updated to the new DVA-C03 exam version". Older product URL: https://portal.tutorialsdojo.com/courses/aws-certified-developer-associate-practice-exams/ | **Updated per TD** ("fully updated to the new DVA-C03 exam version"). TD says 400+ questions. One portal page still showed the C02 title in a cached copy. |
| Tutorials Dojo: DVA-C03 video course | https://portal.tutorialsdojo.com/courses/aws-certified-developer-associate-video-course | Titled DVA-C03. 11+ hours, 1 full practice exam, PlayCloud labs. |
| Tutorials Dojo: DVA-C03 study path (free) | https://tutorialsdojo.com/aws-certified-developer-associate-dva-c03-study-path | Updated 2026-11-12. **Caution:** its summary table has errors. It says "10 unidentified unscored" (official: 15) and "Registration opened December 1, 2026" (official: Oct 27). |
| Tutorials Dojo: "What's new in DVA-C03" | https://tutorialsdojo.com/whats-new-with-the-aws-certified-developer-associate-dva-c03 | Summary of changes |
| Adrian Cantrill / learn.cantrill.io: *AWS Certified Developer – Associate (DVA-C03)* (instructor: James Lee) | https://learn.cantrill.io/p/aws-certified-developer-associate-dva-c03 | **DVA-C03 course exists.** The page says "This course is for the current version ... (DVA-C03)", and the old C02 course is marked "LEGACY – USE THE DVA-C03 COURSE". One bundle page still labels it "(IN DEVELOPMENT)", so it may not be complete. Check the curriculum before relying on it. |
| Cantrill bundles | https://learn.cantrill.io/p/aws-all-associate-bundle | |

Other DVA-C03 practice sets exist (Udemy third-party sets, Exametics, Knowza, Dometrain, SaveMyCert, CertiCloud app, and others). They are lower-trust or unvetted, and some say they are AI-assisted. Avoid "dump" sites such as PassCertHub and CertifyCerts, which appear in spam comments. Dumps violate the AWS Certification Program Agreement.

### 10.3 Communities [THIRD-PARTY]
- r/AWSCertifications: https://www.reddit.com/r/AWSCertifications/ . The usual advice there is Maarek or Cantrill for learning plus Tutorials Dojo for practice. As of this date, DVA-C03 pass reports are still sparse.
- AWS re:Post: https://repost.aws/ (AWS-run)
- AWS Builder Center: https://builder.aws.com/ (AWS-hosted community articles)
- Tutorials Dojo Slack study group (linked from TD pages)

---

## 11. Facts not confirmed from an official source
- That a DVA-C03 **Official Practice Exam** (step 4) is already live on Skill Builder, and its question count. Skill Builder pages could not be fetched.
- The size of the Official Practice Question Set (20 questions) comes from a Class Central listing, not from AWS directly.
- Whether Maarek's main video course has been fully re-cut for C03. The title still says DVA-C02, and only third-party sources mention C03 update lectures.
- Whether the Cantrill/James Lee DVA-C03 course is complete or still in development. Its pages disagree.
- AWS does not publish which in-scope services are new compared with C02. Lists of "new services" come from community authors.
