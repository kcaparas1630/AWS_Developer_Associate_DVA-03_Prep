// Generated from mock-exams/data/*.json. Original questions, written for this course.
window.MOCK_EXAM = {
 "id": "mock-01",
 "title": "DVA-C03 Mock Exam 1",
 "minutes": 130,
 "passPct": 72,
 "questions": [
  {
   "id": "m1-d1-01",
   "domain": 1,
   "skill": "1.1.1",
   "type": "single",
   "select": 1,
   "stem": "An e-commerce web tier sends each new order to an order-fulfillment service through a synchronous HTTP call. During flash sales the fulfillment service slows down, the calls time out, and some orders are lost. Fulfillment can complete several minutes after checkout. Which change decouples the components and prevents lost orders with the least operational overhead?",
   "options": [
    "Place an Application Load Balancer in front of the fulfillment service and add targets during sales events.",
    "Raise the HTTP client timeout in the web tier and retry every failed call up to ten times in a loop.",
    "Have the web tier send each order to an Amazon SQS queue and have the fulfillment service poll the queue.",
    "Write each order to an Amazon ElastiCache cluster that the fulfillment service reads once every minute."
   ],
   "answer": [
    2
   ],
   "explanation": "Amazon SQS lets the web tier hand off each order and return immediately, while the fulfillment service consumes messages at its own pace. Messages are stored durably until they are processed and deleted, so traffic spikes no longer cause lost orders. This asynchronous pattern is the standard way to loosely couple a producer and a slower consumer when the work does not need to finish inside the request.",
   "why": [
    "Incorrect: a load balancer spreads load but the call is still synchronous, so a slow backend still causes timeouts and lost orders.",
    "Incorrect: longer timeouts and aggressive retries keep the components tightly coupled and add even more load on a struggling service.",
    "Correct: a managed SQS queue durably buffers orders so the producer no longer depends on the consumer being available or fast.",
    "Incorrect: an in-memory cache is not a durable message buffer and gives no delivery, visibility timeout, or retry semantics."
   ],
   "ref": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html",
   "qualifier": "least operational overhead"
  },
  {
   "id": "m1-d1-02",
   "domain": 1,
   "skill": "1.1.3",
   "type": "single",
   "select": 1,
   "stem": "A Lambda function writes to an Amazon DynamoDB table and occasionally receives ProvisionedThroughputExceededException errors during traffic bursts. A developer added a loop that retries the write immediately, and the throttling got worse. What should the developer do to make the function more resilient?",
   "options": [
    "Retry the failed write in a tight loop with no delay until DynamoDB accepts the request.",
    "Use the SDK's built-in retries with exponential backoff and jitter, and tune max attempts.",
    "Lower the function's memory setting so that the function sends write requests more slowly.",
    "Catch the exception and return a success response so the caller does not see the failure."
   ],
   "answer": [
    1
   ],
   "explanation": "AWS SDKs retry throttling errors automatically using exponential backoff with full jitter, so each successive retry waits longer and clients do not retry in lockstep. The developer should remove the custom tight loop and configure the SDK retry mode and maximum attempts instead. Backoff with jitter is the recommended pattern for transient and throttling errors against any AWS API.",
   "why": [
    "Incorrect: immediate retries add load at the worst moment and are the reason throttling got worse.",
    "Correct: spacing retries out exponentially with random jitter gives the table time to recover and avoids synchronized retry storms.",
    "Incorrect: memory size changes CPU allocation, not request pacing, and is not a reliable throttling control.",
    "Incorrect: hiding the error silently drops data and does nothing to make the write succeed."
   ],
   "ref": "https://docs.aws.amazon.com/sdkref/latest/guide/feature-retry-behavior.html"
  },
  {
   "id": "m1-d1-03",
   "domain": 1,
   "skill": "1.1.4",
   "type": "single",
   "select": 1,
   "stem": "A company exposes a REST API in Amazon API Gateway that uses a Lambda proxy integration. Many clients send POST requests whose JSON bodies are missing required fields, and the Lambda function spends time and money rejecting them. The developer wants API Gateway to reject these requests before the function is invoked. Which solution requires the least effort?",
   "options": [
    "Add a mapping template to the integration response that strips invalid fields from the body.",
    "Define a model with a JSON schema for the body and enable a request validator on the method.",
    "Attach an AWS WAF rate-based rule to the API stage that blocks clients sending bad requests.",
    "Add a Lambda authorizer that parses the request body and denies requests with missing fields."
   ],
   "answer": [
    1
   ],
   "explanation": "REST APIs in API Gateway support basic request validation: you attach a model (a JSON schema) to the method request and enable a validator for the body, parameters, or both. Requests that fail validation receive a 400 Bad Request response from API Gateway, so the backend is never called. This is configuration only and needs no extra code.",
   "why": [
    "Incorrect: integration response templates transform the backend's response, so the function would still be invoked.",
    "Correct: API Gateway validates the body against the model and returns a 400 error without invoking the backend.",
    "Incorrect: rate-based rules limit request volume per client; they do not check JSON body structure.",
    "Incorrect: a Lambda authorizer adds another function to maintain and is meant for authorization, not schema validation."
   ],
   "ref": "https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-method-request-validation.html",
   "qualifier": "least effort"
  },
  {
   "id": "m1-d1-04",
   "domain": 1,
   "skill": "1.1.6",
   "type": "single",
   "select": 1,
   "stem": "A company collects telemetry from 50,000 IoT devices. Records from each device must be processed in the order they were produced. Three independent applications must read the same records, and the team must be able to reprocess data from the previous 24 hours after a bug fix. Which AWS service and configuration meet these requirements?",
   "options": [
    "An Amazon SQS standard queue for each application, with the devices writing to all three queues.",
    "An Amazon SNS standard topic with one Amazon SQS standard queue subscribed for each application.",
    "An Amazon Data Firehose stream that delivers records directly to each of the three applications.",
    "Amazon Kinesis Data Streams with the device ID used as the partition key for each record."
   ],
   "answer": [
    3
   ],
   "explanation": "Kinesis Data Streams keeps the order of records within a shard, and the partition key decides the shard, so using the device ID keeps each device's records ordered. Many consumer applications can read the same stream independently, each tracking its own position. Because records stay in the stream for the retention period (24 hours by default), consumers can go back and reprocess them.",
   "why": [
    "Incorrect: standard queues do not guarantee ordering, and a message is gone once a consumer deletes it, so it cannot be replayed.",
    "Incorrect: standard topics and queues do not preserve order, and consumed messages cannot be replayed later.",
    "Incorrect: Firehose delivers to storage and analytics destinations, not to custom consumers, and does not support replay.",
    "Correct: records with the same partition key go to the same shard in order, multiple consumers can read the stream, and records can be re-read during the retention period."
   ],
   "ref": "https://docs.aws.amazon.com/streams/latest/dev/key-concepts.html"
  },
  {
   "id": "m1-d1-05",
   "domain": 1,
   "skill": "1.1.5",
   "type": "single",
   "select": 1,
   "stem": "A developer writes a script that uses the AWS SDK to call the S3 ListObjectsV2 operation on a bucket that contains 25,000 objects. The script processes only the first 1,000 objects and then exits without errors. How should the developer fix the script?",
   "options": [
    "Add the s3:ListBucket permission for every prefix in the bucket to the script's IAM policy.",
    "Wait a few minutes for S3 listings to become consistent and then call ListObjectsV2 again.",
    "Raise the SDK client's socket timeout so that the full listing can be returned in one response.",
    "Use the SDK paginator, or pass each response's ContinuationToken, until IsTruncated is false."
   ],
   "answer": [
    3
   ],
   "explanation": "ListObjectsV2 returns up to 1,000 keys per request and sets IsTruncated to true when more keys exist, along with a NextContinuationToken. The script must keep calling the API with that token, or use the SDK's built-in paginator, which handles the loop. Paginated responses are common across AWS APIs, and application code must expect them.",
   "why": [
    "Incorrect: a permissions problem would cause an AccessDenied error, not a cleanly truncated result.",
    "Incorrect: S3 listings are strongly consistent, and waiting does not change the 1,000-key page size.",
    "Incorrect: the response is limited by the page size, not by a client timeout.",
    "Correct: ListObjectsV2 returns at most 1,000 keys per call, so the script must request the following pages."
   ],
   "ref": "https://docs.aws.amazon.com/AmazonS3/latest/API/API_ListObjectsV2.html"
  },
  {
   "id": "m1-d1-06",
   "domain": 1,
   "skill": "1.1.8",
   "type": "single",
   "select": 1,
   "stem": "A photo-sharing application stores uploads in an Amazon S3 bucket. Each new object must trigger three independent processes: thumbnail generation, content moderation, and metadata indexing. Each process must retry on its own and work at its own pace, and the team expects to add more processes later without changing the bucket's notification configuration. Which design meets these requirements?",
   "options": [
    "Send an S3 event notification to an Amazon SNS topic and subscribe one Amazon SQS queue for each process.",
    "Create three S3 event notifications with the same event type and prefix, each targeting a Lambda function.",
    "Invoke one Lambda function from the S3 event and have it call the three processes one after another.",
    "Run a scheduled job on Amazon EC2 that lists new objects each minute and calls each of the processes."
   ],
   "answer": [
    0
   ],
   "explanation": "The S3-to-SNS-to-SQS fan-out pattern sends one bucket event to many consumers. Each SQS queue buffers messages for its own consumer, so every process retries and scales independently. New processes only need a new queue subscribed to the topic, and the bucket's notification configuration stays the same.",
   "why": [
    "Correct: SNS fans the single event out to independent SQS queues, and new subscribers can be added without touching the bucket.",
    "Incorrect: S3 rejects notification configurations that overlap on the same event type and prefix, and adding processes would mean changing the bucket.",
    "Incorrect: a single sequential function couples the processes so one failure or slow step affects the others.",
    "Incorrect: polling adds delay and operational overhead and is not event-driven."
   ],
   "ref": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventNotifications.html"
  },
  {
   "id": "m1-d1-07",
   "domain": 1,
   "skill": "1.1.9",
   "type": "single",
   "select": 1,
   "stem": "A development team uses Kiro to build a new payments feature. Before the AI agent writes any code, the tech lead wants it to produce user stories with acceptance criteria, a technical design with sequence diagrams, and a list of discrete implementation tasks that the team can review and then track. Which Kiro capability should the team use?",
   "options": [
    "Create a spec for the feature so Kiro generates requirements, design, and task documents.",
    "Create an agent hook that runs when a file is saved and generates the design documents.",
    "Add steering files that describe the team's coding conventions and preferred libraries.",
    "Write the feature by hand and rely on inline code completions to fill in the details."
   ],
   "answer": [
    0
   ],
   "explanation": "Kiro's spec-driven development turns a feature idea into three artifacts: requirements.md with user stories and acceptance criteria, design.md with the architecture and sequence diagrams, and tasks.md with trackable implementation tasks. The team can review each phase before Kiro writes code. Hooks and steering files support the workflow but do not create these planning documents.",
   "why": [
    "Correct: Kiro specs produce requirements.md, design.md, and tasks.md and track the progress of each task.",
    "Incorrect: hooks automate actions when events occur, such as running a linter on save; they do not drive a planning workflow.",
    "Incorrect: steering files give the agent lasting project context but do not create requirements, a design, or a task plan.",
    "Incorrect: inline completions help with code as it is typed and skip the structured planning the lead wants."
   ],
   "ref": "https://kiro.dev/docs/specs/"
  },
  {
   "id": "m1-d1-08",
   "domain": 1,
   "skill": "1.1.10",
   "type": "single",
   "select": 1,
   "stem": "An application calls one foundation model in Amazon Bedrock by using the InvokeModel API with a request body specific to that model. The team wants to compare models from several providers and to support multi-turn conversations and tool use, with as few code changes as possible when they switch models. What should the developer do?",
   "options": [
    "Fine-tune each candidate model so that all of them accept the same request body as the current one.",
    "Use the Bedrock Converse API, which provides a consistent message format across supported models.",
    "Purchase Provisioned Throughput for each candidate model and continue to call the InvokeModel API.",
    "Create a Bedrock knowledge base to translate each request into the format required by each model."
   ],
   "answer": [
    1
   ],
   "explanation": "The Converse API (and ConverseStream) gives a single interface for sending messages, system prompts, inference parameters, and tool definitions to any model that supports it. Because the format is the same across providers, the application can switch models by changing the model ID. InvokeModel requires a request body in each model provider's own format.",
   "why": [
    "Incorrect: fine-tuning changes model behavior, not the API request schema, and adds cost and effort.",
    "Correct: Converse uses one request and response structure for messages and tool use, so switching models is mostly a change of model ID.",
    "Incorrect: Provisioned Throughput reserves capacity; it does not change model-specific request formats.",
    "Incorrect: knowledge bases add retrieval-augmented generation from your data; they do not translate request formats."
   ],
   "ref": "https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html"
  },
  {
   "id": "m1-d1-09",
   "domain": 1,
   "skill": "1.2.1",
   "type": "multi",
   "select": 2,
   "stem": "A developer must update a Lambda function so it can query an Amazon RDS for MySQL database that runs in private subnets of a VPC. The function does not currently have any VPC configuration. Which TWO actions are required? (Select TWO.)",
   "options": [
    "Give the execution role permissions to manage network interfaces, such as the AWSLambdaVPCAccessExecutionRole policy.",
    "Attach an internet gateway to the private subnets so the function can reach the database endpoint.",
    "Configure the function with private subnet IDs and a security group that the database security group allows.",
    "Assign an Elastic IP address to the function so the database security group can allow that address.",
    "Enable provisioned concurrency on the function so that it receives a static private IP address."
   ],
   "answer": [
    0,
    2
   ],
   "explanation": "To reach resources in a VPC, a Lambda function must be configured with subnets and security groups, and Lambda creates network interfaces there for it. The execution role needs EC2 network interface permissions, which the AWSLambdaVPCAccessExecutionRole managed policy provides. The database's security group must then allow inbound traffic from the function's security group on the database port.",
   "why": [
    "Correct: Lambda uses the execution role to create and manage the network interfaces it uses to reach the VPC.",
    "Incorrect: an internet gateway is not needed for private traffic inside the VPC and would make the subnets public.",
    "Correct: Lambda needs subnets and security groups to create network interfaces in the VPC, and the database must accept traffic from that security group.",
    "Incorrect: Lambda functions cannot be given Elastic IP addresses, and the database is reached over private addresses.",
    "Incorrect: provisioned concurrency pre-initializes execution environments; it has nothing to do with VPC networking."
   ],
   "ref": "https://docs.aws.amazon.com/lambda/latest/dg/configuration-vpc.html"
  },
  {
   "id": "m1-d1-10",
   "domain": 1,
   "skill": "1.2.2",
   "type": "single",
   "select": 1,
   "stem": "A Lambda function is invoked asynchronously by Amazon EventBridge and writes to a legacy relational database that supports at most 50 concurrent connections. During spikes, the function scales to hundreds of concurrent executions and the database refuses connections. Other functions in the account must not be affected. What should the developer configure?",
   "options": [
    "Set provisioned concurrency of 50 on the function so that 50 environments are always initialized.",
    "Set reserved concurrency of 50 on the function so it can never run more than 50 instances at once.",
    "Increase the function timeout to 15 minutes so that each execution waits for a free connection.",
    "Decrease the function memory to 128 MB so that each execution uses fewer database connections."
   ],
   "answer": [
    1
   ],
   "explanation": "Reserved concurrency sets the maximum number of concurrent instances for a function and also sets that capacity aside from the account's pool, so other functions are not affected. With a limit of 50, the function cannot open more connections than the database allows. For asynchronous invocations, Lambda queues throttled events and retries them, so events are not lost.",
   "why": [
    "Incorrect: provisioned concurrency keeps environments warm but does not stop the function from scaling beyond that number.",
    "Correct: reserved concurrency caps the function's concurrent executions, and throttled asynchronous events are retried by Lambda.",
    "Incorrect: a longer timeout keeps executions open longer and makes connection exhaustion worse.",
    "Incorrect: memory size does not control how many connections or concurrent executions there are."
   ],
   "ref": "https://docs.aws.amazon.com/lambda/latest/dg/configuration-concurrency.html"
  },
  {
   "id": "m1-d1-11",
   "domain": 1,
   "skill": "1.2.3",
   "type": "single",
   "select": 1,
   "stem": "A Lambda function is invoked asynchronously. Today, events that still fail after all retries go to a dead-letter queue, but the operations team says the messages contain only the original event and not the error message or stack trace. The team wants failed events sent to an Amazon SQS queue together with details about the invocation and the error. What should the developer do?",
   "options": [
    "Set the asynchronous maximum retry attempts to 10 so that fewer events reach the queue.",
    "Configure an on-failure destination for asynchronous invocations that targets the SQS queue.",
    "Turn on AWS X-Ray active tracing so that failed event payloads are copied to the queue.",
    "Configure an on-success destination and filter the records for responses with errors."
   ],
   "answer": [
    1
   ],
   "explanation": "Lambda destinations for asynchronous invocations send an invocation record that contains the original request payload, request context, and response context and payload, including the function error. A dead-letter queue receives only the event itself. Configuring an on-failure destination that targets the SQS queue gives the team the error details they need.",
   "why": [
    "Incorrect: asynchronous invocations allow at most 2 retries, and more retries would not add error details.",
    "Correct: destination records include the request payload plus context and response details such as the error.",
    "Incorrect: X-Ray records traces for analysis; it does not deliver event payloads to SQS.",
    "Incorrect: on-success destinations receive only successful invocations, so failures would never arrive."
   ],
   "ref": "https://docs.aws.amazon.com/lambda/latest/dg/invocation-async-retain-records.html"
  },
  {
   "id": "m1-d1-12",
   "domain": 1,
   "skill": "1.2.4",
   "type": "single",
   "select": 1,
   "stem": "A Lambda function processes messages from an Amazon SQS queue with a batch size of 10. When one message in a batch fails, the whole batch returns to the queue, and the messages that succeeded are processed again. The developer must keep the batch size of 10 and stop reprocessing successful messages. What should the developer do?",
   "options": [
    "Set the queue's visibility timeout to six times the function timeout to avoid duplicate deliveries.",
    "Enable ReportBatchItemFailures on the event source mapping and return the IDs of failed messages.",
    "Configure a dead-letter queue on the source queue with a maxReceiveCount value of 1.",
    "Replace the standard queue with a FIFO queue so that each message is delivered exactly once."
   ],
   "answer": [
    1
   ],
   "explanation": "When ReportBatchItemFailures is turned on for the event source mapping, the function returns a batchItemFailures list with the message IDs that failed. Lambda then deletes the other messages from the queue and only the failed ones become visible again for retry. Without it, any error makes the entire batch visible again.",
   "why": [
    "Incorrect: a correct visibility timeout is good practice but does not stop a failed batch from returning in full.",
    "Correct: with partial batch responses, Lambda deletes the successful messages and makes only the listed failures visible again.",
    "Incorrect: this moves the whole batch, including good messages, to the DLQ after one failure.",
    "Incorrect: FIFO queues still return the whole batch when the function reports an error."
   ],
   "ref": "https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html"
  },
  {
   "id": "m1-d1-13",
   "domain": 1,
   "skill": "1.2.2",
   "type": "single",
   "select": 1,
   "stem": "A team maintains twelve Python Lambda functions that all bundle the same internal utility library and a large third-party dependency. Every library update requires rebuilding and redeploying all twelve deployment packages. The team wants to share this code across the functions and keep each package small. What should the team do?",
   "options": [
    "Store the library in Amazon S3 and download it to /tmp at the start of each invocation.",
    "Encode the library in an environment variable that each function decodes at startup.",
    "Package the library as a Lambda extension that runs alongside every function invocation.",
    "Package the library and dependency as a Lambda layer and add the layer to each function."
   ],
   "answer": [
    3
   ],
   "explanation": "Lambda layers are .zip archives of libraries, dependencies, or custom runtimes that are extracted into the /opt directory of the execution environment. Several functions can use the same layer version, so the shared code is published once and the function packages stay small. When the library changes, the team publishes a new layer version and updates the functions to use it.",
   "why": [
    "Incorrect: downloading code on each invocation adds latency and cost and is harder to manage.",
    "Incorrect: environment variables are limited to 4 KB in total and are meant for configuration, not code.",
    "Incorrect: extensions are companion processes for monitoring, security, or governance tools, not a way to share libraries.",
    "Correct: layers hold shared libraries separately from function code, and functions reference a layer version."
   ],
   "ref": "https://docs.aws.amazon.com/lambda/latest/dg/chapter-layers.html"
  },
  {
   "id": "m1-d1-14",
   "domain": 1,
   "skill": "1.2.3",
   "type": "multi",
   "select": 2,
   "stem": "A Lambda function consumes records from an Amazon Kinesis data stream. A malformed record makes the function fail every time, and the shard stops making progress until the record expires from the stream. The developer wants the shard to keep moving and wants to keep the failing records for later analysis. Which TWO event source mapping settings should the developer configure? (Select TWO.)",
   "options": [
    "Change the starting position of the event source mapping from TRIM_HORIZON to LATEST.",
    "Turn on BisectBatchOnFunctionError so failing batches are split to isolate the bad record.",
    "Set MaximumRetryAttempts and configure an on-failure destination such as an SQS queue.",
    "Configure a dead-letter queue in the function's asynchronous invocation settings.",
    "Increase the data stream's retention period from 24 hours to the 7-day maximum."
   ],
   "answer": [
    1,
    2
   ],
   "explanation": "By default, Lambda retries a failing stream batch until the records expire, which blocks the shard. BisectBatchOnFunctionError splits a failed batch in two and retries each half, which isolates the bad record. MaximumRetryAttempts (or MaximumRecordAgeInSeconds) limits retries, and an on-failure destination receives details of the discarded batch so it can be analyzed later.",
   "why": [
    "Incorrect: the starting position only applies when the mapping starts reading and does not fix a poison record.",
    "Correct: splitting the batch lets good records succeed and narrows the failure down to the bad record.",
    "Correct: limiting retries lets processing move past the record, and the destination keeps details of what was discarded.",
    "Incorrect: asynchronous invocation settings do not apply to stream records read through an event source mapping.",
    "Incorrect: longer retention makes the shard stay blocked for even longer."
   ],
   "ref": "https://docs.aws.amazon.com/lambda/latest/dg/kinesis-on-failure-destination.html"
  },
  {
   "id": "m1-d1-15",
   "domain": 1,
   "skill": "1.3.4",
   "type": "single",
   "select": 1,
   "stem": "An Amazon DynamoDB table stores orders and uses order_status as its partition key. The attribute has only three values: PENDING, SHIPPED, and DELIVERED. The table is throttled during peak hours even though the consumed capacity is far below the table's provisioned capacity. What should the developer do to fix the root cause?",
   "options": [
    "Switch the table to on-demand capacity mode so that DynamoDB removes the throttling.",
    "Double the provisioned write capacity units so that each status value receives more throughput.",
    "Add a global secondary index that uses order_status as its partition key for the writes.",
    "Redesign the table to use a high-cardinality attribute, such as order_id, as the partition key."
   ],
   "answer": [
    3
   ],
   "explanation": "DynamoDB spreads data and throughput across partitions based on the partition key value. With only three values, almost all traffic goes to a few partitions, which hit their per-partition limits while the rest of the table's capacity is unused. A high-cardinality key such as order_id distributes requests evenly, which is the main rule of partition key design.",
   "why": [
    "Incorrect: on-demand mode still applies per-partition throughput limits, so a few hot keys are still throttled.",
    "Incorrect: extra table capacity does not raise the throughput available to a single hot partition key.",
    "Incorrect: an index keyed on the same three values has the same hot-key problem.",
    "Correct: many distinct key values spread traffic evenly across partitions and remove the hot keys."
   ],
   "ref": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-design.html"
  },
  {
   "id": "m1-d1-16",
   "domain": 1,
   "skill": "1.3.4",
   "type": "single",
   "select": 1,
   "stem": "A DynamoDB table in production has customer_id as the partition key and order_date as the sort key. A new feature must query one customer's orders sorted by order_total, and the results must be strongly consistent. The developer must avoid reading the whole table. Which solution meets these requirements?",
   "options": [
    "Add a global secondary index on customer_id and order_total and set ConsistentRead to true when querying.",
    "Call UpdateTable to add a local secondary index on customer_id and order_total to the existing table.",
    "Create a new table with a local secondary index on customer_id and order_total, then migrate the data.",
    "Query the base table for the customer and use a ProjectionExpression on order_total to sort results."
   ],
   "answer": [
    2
   ],
   "explanation": "A local secondary index keeps the table's partition key and adds an alternate sort key, so it can return a customer's orders sorted by order_total. Unlike a global secondary index, it supports strongly consistent reads. Local secondary indexes must be defined when the table is created, so the data must be moved to a new table that includes the index.",
   "why": [
    "Incorrect: global secondary indexes support only eventually consistent reads.",
    "Incorrect: local secondary indexes cannot be added to a table that already exists.",
    "Correct: local secondary indexes support strongly consistent reads, but they can only be created along with the table.",
    "Incorrect: a projection expression selects attributes and does not change the sort order."
   ],
   "ref": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/LSI.html"
  },
  {
   "id": "m1-d1-17",
   "domain": 1,
   "skill": "1.3.4",
   "type": "single",
   "select": 1,
   "stem": "An application reads items of 7 KB each from a DynamoDB table that uses provisioned capacity. The application performs 150 eventually consistent reads per second. How many read capacity units (RCUs) must the developer provision?",
   "options": [
    "75",
    "263",
    "150",
    "300"
   ],
   "answer": [
    2
   ],
   "explanation": "One RCU is one strongly consistent read per second, or two eventually consistent reads per second, for an item up to 4 KB. Item size is rounded up to the next 4 KB, so a 7 KB item needs 2 units for a strongly consistent read and 1 RCU for an eventually consistent read. 150 reads per second x 1 RCU = 150 RCUs.",
   "why": [
    "Incorrect: this halves the result again and ignores that each read needs a full 8 KB of capacity.",
    "Incorrect: this divides 7 KB by 4 KB without rounding up to the next 4 KB boundary.",
    "Correct: 7 KB rounds up to 8 KB, which is 2 units for a strongly consistent read, and an eventually consistent read needs half of that, 1 RCU per read.",
    "Incorrect: this is the capacity needed for 150 strongly consistent reads per second."
   ],
   "ref": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/provisioned-capacity-mode.html"
  },
  {
   "id": "m1-d1-18",
   "domain": 1,
   "skill": "1.3.4",
   "type": "single",
   "select": 1,
   "stem": "A help desk application stores tickets in a 50 GB DynamoDB table with ticket_id as the partition key. To show an agent their open tickets, the application runs a Scan with a FilterExpression on assignee_id and status. The operation is slow and uses a large amount of read capacity. What should the developer do to make this access pattern efficient?",
   "options": [
    "Add a ProjectionExpression to the Scan so that only the needed attributes are returned to the application.",
    "Use a parallel Scan with more segments so that the table is read faster by several workers at once.",
    "Set a smaller Limit value on the Scan so that each page of results consumes fewer read capacity units.",
    "Create a global secondary index keyed on assignee_id with status as the sort key, then Query it."
   ],
   "answer": [
    3
   ],
   "explanation": "A Scan reads every item in the table, and the FilterExpression is applied only after the items are read, so capacity is used for all of them. A global secondary index keyed on assignee_id and status lets the application use a Query with a key condition that reads only the matching items. Designing indexes around access patterns is how DynamoDB avoids costly scans.",
   "why": [
    "Incorrect: projections reduce the data returned, but the Scan still reads, and is charged for, every item.",
    "Incorrect: a parallel Scan finishes sooner but still reads the whole table and uses as much or more capacity.",
    "Incorrect: Limit only splits the Scan into more pages; reading the full table costs the same.",
    "Correct: a Query on the index reads only the items for that assignee and status, instead of the entire table."
   ],
   "ref": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/GSI.html"
  },
  {
   "id": "m1-d1-19",
   "domain": 1,
   "skill": "1.3.1",
   "type": "single",
   "select": 1,
   "stem": "An application stores user session records in DynamoDB. Each record should be removed about 24 hours after the user's last activity; deletion does not have to happen at the exact second. The developer wants this to happen automatically without consuming write capacity for the deletes. What should the developer do?",
   "options": [
    "Store the expiry time as a Number in Unix epoch seconds and enable TTL on that attribute.",
    "Store the expiry time as an ISO 8601 string attribute and enable TTL on that attribute.",
    "Schedule a Lambda function every hour to Scan the table and delete the expired items.",
    "Configure an Amazon S3 Lifecycle rule that expires the session records after one day."
   ],
   "answer": [
    0
   ],
   "explanation": "DynamoDB Time to Live compares a Number attribute holding a Unix epoch timestamp in seconds with the current time and deletes expired items in the background. TTL deletes do not consume write throughput. Deletion usually happens within a few days of expiry, so applications that need precision should also filter out expired items when reading.",
   "why": [
    "Correct: TTL deletes items whose epoch-seconds timestamp has passed, in the background, without using write capacity.",
    "Incorrect: TTL only acts on attributes of the Number type that hold epoch seconds, so string dates are ignored.",
    "Incorrect: scanning and deleting consumes read and write capacity and adds code to run and maintain.",
    "Incorrect: S3 Lifecycle rules apply to objects in S3 buckets, not to items in DynamoDB tables."
   ],
   "ref": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/TTL.html"
  },
  {
   "id": "m1-d1-20",
   "domain": 1,
   "skill": "1.3.3",
   "type": "single",
   "select": 1,
   "stem": "A product catalog service reads items from DynamoDB with GetItem and Query calls. Traffic is read-heavy, and the service now needs read latency in microseconds instead of single-digit milliseconds. The team wants to make as few application code changes as possible. Which solution meets these requirements?",
   "options": [
    "Deploy an Amazon ElastiCache cluster and add lazy-loading cache logic to every read path.",
    "Deploy a DynamoDB Accelerator (DAX) cluster and switch the application to the DAX client.",
    "Place an Amazon CloudFront distribution directly in front of the DynamoDB table endpoint.",
    "Increase the provisioned read capacity and switch every read to a strongly consistent read."
   ],
   "answer": [
    1
   ],
   "explanation": "DAX is a fully managed, in-memory cache for DynamoDB that can return reads in microseconds. Because the DAX client uses the same API calls as DynamoDB, the application mostly changes the client it creates and keeps its existing GetItem and Query calls. DAX is the caching option to pick when the data store is DynamoDB and the goal is low latency with little code change.",
   "why": [
    "Incorrect: ElastiCache can be fast, but the team would have to write and maintain cache logic for every read.",
    "Correct: DAX is an in-memory cache that is API-compatible with DynamoDB, so code changes are minimal.",
    "Incorrect: CloudFront caches HTTP content from origins; it cannot act as a cache for DynamoDB API calls.",
    "Incorrect: more capacity prevents throttling but does not reduce latency to microseconds."
   ],
   "ref": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DAX.html"
  },
  {
   "id": "m1-d2-01",
   "domain": 2,
   "skill": "2.1.1",
   "type": "multi",
   "select": 2,
   "stem": "A mobile app lets users sign up with an email address or sign in with their Google account. After signing in, each user must upload photos directly to their own prefix in an Amazon S3 bucket by using temporary AWS credentials. No long-term credentials can be stored in the app. Which TWO steps should the developer take? (Select TWO.)",
   "options": [
    "Store one access key in AWS Secrets Manager and have the app retrieve it each time it starts.",
    "Pass the user pool ID token in the Authorization header of S3 PutObject requests as AWS credentials.",
    "Authenticate users with an Amazon Cognito user pool that has Google configured as a social identity provider.",
    "Create an IAM user for each app user and store that user's access keys in the app's local storage.",
    "Use an Amazon Cognito identity pool to exchange the user pool token for temporary credentials for an IAM role."
   ],
   "answer": [
    2,
    4
   ],
   "explanation": "Cognito user pools are user directories that authenticate users, including through social identity providers such as Google, and issue JSON Web Tokens. Cognito identity pools exchange those tokens for temporary AWS credentials for an IAM role. The role policy can use the identity ID policy variable so that each user can only write to their own S3 prefix.",
   "why": [
    "Incorrect: a shared long-term key exposes every user's data and still has to be accessed from the device.",
    "Incorrect: S3 does not accept Cognito tokens; requests must be signed with AWS credentials.",
    "Correct: the user pool handles sign-up and sign-in for both email users and Google users and issues tokens.",
    "Incorrect: IAM users per app user do not scale and put long-term credentials on devices.",
    "Correct: the identity pool trades the token for temporary AWS credentials, and the role policy can limit each user to their own prefix."
   ],
   "ref": "https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-identity.html"
  },
  {
   "id": "m1-d2-02",
   "domain": 2,
   "skill": "2.1.7",
   "type": "multi",
   "select": 2,
   "stem": "An application runs on Amazon EC2 instances in account A with an instance role. It must read objects from an S3 bucket in account B. The security team in account B wants to control this access through an IAM role in account B that they manage. Which TWO actions should be taken? (Select TWO.)",
   "options": [
    "In account B, add the new role to an IAM group whose policy includes the users from account A.",
    "In account A, create an IAM user for the application and share its access keys with account B.",
    "In account A, allow sts:AssumeRole on the role ARN in the instance role, and have the app call AssumeRole.",
    "In account B, create a role with S3 read permissions and a trust policy that allows account A to assume it.",
    "In account B, add a bucket ACL that grants read access to the private IP addresses of the instances."
   ],
   "answer": [
    2,
    3
   ],
   "explanation": "Cross-account access with roles needs both sides to agree. The role in account B must have a trust policy that allows the principal from account A, and a permissions policy for the bucket. The instance role in account A must be allowed to call sts:AssumeRole on that role ARN, and the application then uses the temporary credentials returned by STS.",
   "why": [
    "Incorrect: roles cannot be added to IAM groups, and groups cannot contain users from another account.",
    "Incorrect: sharing long-term access keys across accounts is insecure and does not use the role the team wants.",
    "Correct: the caller in account A also needs permission to call sts:AssumeRole, and the app then uses the temporary credentials that are returned.",
    "Correct: the trust policy names who can assume the role, and the permissions policy defines what the role can do in account B.",
    "Incorrect: S3 ACLs grant access to AWS accounts or groups, not to IP addresses."
   ],
   "ref": "https://docs.aws.amazon.com/IAM/latest/UserGuide/tutorial_cross-account-with-roles.html"
  },
  {
   "id": "m1-d2-03",
   "domain": 2,
   "skill": "2.1.3",
   "type": "single",
   "select": 1,
   "stem": "An application on an Amazon EC2 instance uses the AWS SDK with default settings. The instance profile role allows access to a DynamoDB table, but the application's calls fail with AccessDenied errors that name an old IAM user. The developer finds that AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY are still set in the instance's environment from earlier testing. What is the cause?",
   "options": [
    "The instance profile credentials expired, so the SDK fell back to the keys in the environment variables.",
    "IMDSv2 stops the SDK from reading role credentials unless the response hop limit is raised to 3.",
    "The SDK's default credential provider chain checks environment variables before the instance profile.",
    "Instance profile roles cannot call DynamoDB unless the VPC has a gateway endpoint for DynamoDB."
   ],
   "answer": [
    2
   ],
   "explanation": "AWS SDKs look for credentials in a fixed order and stop at the first source that provides them. Environment variables are checked before the EC2 instance profile, so the old user's keys are used for every request. Removing the environment variables lets the SDK use the role's temporary credentials, which is the recommended practice on EC2.",
   "why": [
    "Incorrect: the SDK refreshes instance profile credentials automatically, and the environment variables are checked first anyway.",
    "Incorrect: the default hop limit works for applications that run directly on the instance.",
    "Correct: the SDK uses the first credentials it finds, and environment variables come before instance metadata.",
    "Incorrect: an endpoint changes the network path, not which IAM identity signs the request."
   ],
   "ref": "https://docs.aws.amazon.com/sdkref/latest/guide/standardized-credentials.html"
  },
  {
   "id": "m1-d2-04",
   "domain": 2,
   "skill": "2.1.4",
   "type": "single",
   "select": 1,
   "stem": "A Lambda function generates S3 presigned URLs for downloads by using the credentials of its execution role, and sets the expiration to 7 days. Users report that the links stop working after a few hours. What is the most likely cause?",
   "options": [
    "The URLs were signed with temporary role credentials, and they expire when those credentials expire.",
    "Amazon S3 limits every presigned URL to a maximum lifetime of 12 hours, whatever value is requested.",
    "The bucket's default encryption setting invalidates presigned URLs each time the KMS key is used.",
    "A presigned URL becomes invalid after the first download, so users must request a new link each time."
   ],
   "answer": [
    0
   ],
   "explanation": "A presigned URL is only valid as long as the credentials that signed it. A Lambda execution role provides temporary session credentials that expire after a few hours, so URLs signed with them stop working early. For long-lived links, sign with credentials that last as long as the link must, or have clients request new URLs when they need them.",
   "why": [
    "Correct: a presigned URL stops working when the credentials used to sign it expire, even if a later expiration time was set.",
    "Incorrect: URLs signed with SigV4 through the SDK or CLI can be valid for up to 7 days; 12 hours is the console limit.",
    "Incorrect: encryption settings do not shorten the lifetime of presigned URLs.",
    "Incorrect: presigned URLs can be used many times until they expire."
   ],
   "ref": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html",
   "qualifier": "most likely cause"
  },
  {
   "id": "m1-d2-05",
   "domain": 2,
   "skill": "2.1.4",
   "type": "single",
   "select": 1,
   "stem": "A training company serves hundreds of video files from a premium section of its site through Amazon CloudFront with an S3 origin. Only paying subscribers should access the premium files, and the company does not want to change the URLs of the existing files. Users must not be able to bypass CloudFront and download the files from S3. Which solution meets these requirements?",
   "options": [
    "Generate an S3 presigned URL for each video and keep the bucket open to public read requests.",
    "Use a CloudFront signed URL for every file and allow public read access to the S3 bucket.",
    "Use CloudFront signed cookies and lock the bucket to CloudFront with origin access control.",
    "Add an AWS WAF geographic match rule that allows only the countries where subscribers live."
   ],
   "answer": [
    2
   ],
   "explanation": "CloudFront signed cookies are the right choice when users need access to many restricted files and the existing URLs must stay the same. Signed URLs suit access to individual files. Origin access control lets only the CloudFront distribution read from the S3 bucket, so users cannot go around CloudFront.",
   "why": [
    "Incorrect: a public bucket lets anyone bypass both CloudFront and the presigned URLs.",
    "Incorrect: signed URLs change every link, and a public bucket still allows direct access.",
    "Correct: signed cookies give access to many files without changing their URLs, and OAC blocks direct access to S3.",
    "Incorrect: location does not identify a paying subscriber, so this does not limit access."
   ],
   "ref": "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-choosing-signed-urls-cookies.html"
  },
  {
   "id": "m1-d2-06",
   "domain": 2,
   "skill": "2.1.6",
   "type": "single",
   "select": 1,
   "stem": "An IAM role has the AdministratorAccess managed policy attached. The role also has a permissions boundary that allows only Amazon S3 and Amazon CloudWatch Logs actions. A developer who uses the role calls dynamodb:PutItem. What is the result?",
   "options": [
    "The call is allowed because AdministratorAccess grants every action and overrides the boundary.",
    "The call is allowed because permissions boundaries only limit IAM actions such as creating users and roles.",
    "The call is denied because effective permissions are where the identity policy and the boundary overlap.",
    "The call is denied because AdministratorAccess includes an explicit deny statement for DynamoDB."
   ],
   "answer": [
    2
   ],
   "explanation": "A permissions boundary is a managed policy that sets the maximum permissions an identity-based policy can grant to a user or role. The effective permissions are only the actions allowed by both. Because the boundary does not allow DynamoDB actions, the request is implicitly denied even though AdministratorAccess allows it.",
   "why": [
    "Incorrect: a boundary sets the maximum permissions, and identity policies cannot grant more than it allows.",
    "Incorrect: boundaries apply to all actions the entity performs, not only IAM actions.",
    "Correct: an action must be allowed by both the identity-based policy and the permissions boundary.",
    "Incorrect: AdministratorAccess has no deny statements; the denial comes from the boundary not allowing the action."
   ],
   "ref": "https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_boundaries.html"
  },
  {
   "id": "m1-d2-07",
   "domain": 2,
   "skill": "2.1.6",
   "type": "single",
   "select": 1,
   "stem": "A developer uses AWS CloudFormation to configure an S3 bucket notification that invokes a Lambda function in the same account when objects are created. Stack creation fails with the error \"Unable to validate the following destination configurations.\" What should the developer add to the template?",
   "options": [
    "An s3:PutBucketNotification statement in the IAM execution role policy that is attached to the function.",
    "A lambda:InvokeFunction statement in the function's own execution role that names the S3 bucket.",
    "A bucket policy statement that allows the lambda.amazonaws.com service principal to call s3:GetObject.",
    "An AWS::Lambda::Permission resource that lets s3.amazonaws.com invoke the function for the bucket's ARN."
   ],
   "answer": [
    3
   ],
   "explanation": "Services such as Amazon S3 invoke Lambda functions using permissions in the function's resource-based policy. In CloudFormation, an AWS::Lambda::Permission resource adds that permission for the s3.amazonaws.com principal, usually limited with SourceArn and SourceAccount. S3 checks the destination when the notification is saved, so the permission must exist first; a DependsOn attribute can enforce the order.",
   "why": [
    "Incorrect: the function does not create the notification, so its role does not need this permission.",
    "Incorrect: the execution role controls what the function can call, not who can invoke the function.",
    "Incorrect: this controls reading the bucket, not S3's permission to invoke Lambda.",
    "Correct: S3 needs permission in the function's resource-based policy before it can invoke the function, and it checks this when the notification is created."
   ],
   "ref": "https://docs.aws.amazon.com/lambda/latest/dg/access-control-resource-based.html"
  },
  {
   "id": "m1-d2-08",
   "domain": 2,
   "skill": "2.1.2",
   "type": "single",
   "select": 1,
   "stem": "Developers use the AWS CLI with IAM user access keys. A new policy denies ec2:TerminateInstances unless the condition aws:MultiFactorAuthPresent is true. Each developer has a virtual MFA device assigned. What must a developer do to terminate an instance from the CLI?",
   "options": [
    "Call sts get-session-token with the MFA serial number and code, then use the returned credentials.",
    "Add the current MFA code to the shared credentials file as an aws_mfa_token value for the profile.",
    "Call sts assume-role-with-web-identity and pass the ARN of the MFA device as the web identity token.",
    "Append an --mfa-code option with the current code to the aws ec2 terminate-instances command."
   ],
   "answer": [
    0
   ],
   "explanation": "Requests signed with long-term access keys never include MFA information, so the condition fails. The developer calls sts get-session-token with --serial-number and --token-code and then uses the temporary credentials, which include MFA context. Calls made with those credentials satisfy aws:MultiFactorAuthPresent.",
   "why": [
    "Correct: GetSessionToken with MFA returns temporary credentials that include MFA context, which satisfies the condition.",
    "Incorrect: the credentials file has no setting like this, and long-term keys alone never carry MFA context.",
    "Incorrect: web identity federation uses tokens from an identity provider, not MFA device ARNs.",
    "Incorrect: EC2 API commands do not take MFA codes as options."
   ],
   "ref": "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_mfa_configure-api-require.html"
  },
  {
   "id": "m1-d2-09",
   "domain": 2,
   "skill": "2.2.4",
   "type": "multi",
   "select": 2,
   "stem": "An application must encrypt 50 MB files with an AWS KMS key before storing them. The developer's first attempt calls the KMS Encrypt API directly and fails because the payload is too large. The developer decides to use envelope encryption. Which TWO steps should the developer take? (Select TWO.)",
   "options": [
    "Request a service quota increase for the maximum plaintext size accepted by the Encrypt API.",
    "Encrypt the file locally with the plaintext key and keep only the encrypted data key with it.",
    "Call GenerateDataKey to get a plaintext data key and a copy of it encrypted under the KMS key.",
    "Split each file into 4 KB chunks and call the KMS Encrypt API once for each of the chunks.",
    "Store the plaintext data key next to the encrypted file in S3 so that it can be decrypted later."
   ],
   "answer": [
    1,
    2
   ],
   "explanation": "The KMS Encrypt operation accepts at most 4 KB of plaintext, so it is meant for small secrets and data keys. In envelope encryption, GenerateDataKey returns a plaintext data key and an encrypted copy; the application encrypts the data locally, keeps only the encrypted key with the ciphertext, and removes the plaintext key from memory. To decrypt, it calls KMS Decrypt on the encrypted data key and uses the result locally.",
   "why": [
    "Incorrect: the 4 KB plaintext limit for Encrypt is a fixed limit, not an adjustable quota.",
    "Correct: keeping only the encrypted data key means decryption later requires calling KMS Decrypt with the right permissions.",
    "Correct: GenerateDataKey returns both forms of a data key that the application can use for bulk encryption.",
    "Incorrect: this is not envelope encryption, and thousands of KMS calls per file add latency, cost, and throttling.",
    "Incorrect: storing the plaintext key with the data defeats the encryption."
   ],
   "ref": "https://docs.aws.amazon.com/kms/latest/APIReference/API_GenerateDataKey.html"
  },
  {
   "id": "m1-d2-10",
   "domain": 2,
   "skill": "2.2.3",
   "type": "single",
   "select": 1,
   "stem": "A company must encrypt objects at rest in Amazon S3. The security team must be able to audit each use of the encryption key in AWS CloudTrail and control who can use the key through a key policy, separately from S3 bucket permissions. The application should need minimal changes. Which option meets these requirements?",
   "options": [
    "Server-side encryption with Amazon S3 managed keys (SSE-S3) set as the bucket default.",
    "Server-side encryption with customer-provided keys (SSE-C) supplied with each request.",
    "Client-side encryption with a data key generated and stored on the application servers.",
    "Server-side encryption with AWS KMS keys (SSE-KMS) that uses a customer managed key."
   ],
   "answer": [
    3
   ],
   "explanation": "With SSE-KMS and a customer managed key, S3 calls AWS KMS to encrypt and decrypt each object's data key, and those calls are recorded in CloudTrail. The key policy adds a second layer of control: users need permission on the key as well as on the bucket. Setting SSE-KMS as the bucket default encryption requires almost no application changes.",
   "why": [
    "Incorrect: S3 manages the keys for SSE-S3, so there is no separate key policy or per-key usage audit.",
    "Incorrect: the application must manage and send keys with every request, and AWS does not store them.",
    "Incorrect: this needs significant application changes, and locally stored keys are not audited in CloudTrail.",
    "Correct: KMS logs key usage in CloudTrail, and the key policy controls who can use the key, separately from S3 permissions."
   ],
   "ref": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingKMSEncryption.html"
  },
  {
   "id": "m1-d2-11",
   "domain": 2,
   "skill": "2.2.7",
   "type": "single",
   "select": 1,
   "stem": "An application connects to an Amazon RDS for MySQL database. The security team requires the database password to rotate automatically every 30 days without the team writing custom rotation code, and the application must always retrieve the current password at runtime. Which solution meets these requirements?",
   "options": [
    "Store the credentials in AWS Secrets Manager and turn on automatic rotation for the database secret.",
    "Store the credentials as a Parameter Store SecureString parameter and turn on its rotation schedule.",
    "Store the password in an encrypted Lambda environment variable and redeploy the function monthly.",
    "Turn on automatic key rotation for the KMS key that encrypts the database password at rest."
   ],
   "answer": [
    0
   ],
   "explanation": "AWS Secrets Manager has built-in rotation for Amazon RDS credentials, so it can change the password on the database and in the secret on a schedule. Applications call GetSecretValue at runtime, often with caching, to always get the current value. Parameter Store SecureString can store encrypted values but does not rotate them on its own.",
   "why": [
    "Correct: Secrets Manager rotates RDS credentials on a schedule and updates the database for you.",
    "Incorrect: Parameter Store SecureString parameters have no built-in rotation feature.",
    "Incorrect: manual redeployment is not automatic rotation and does not change the database password.",
    "Incorrect: KMS key rotation changes key material, not the database password."
   ],
   "ref": "https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotating-secrets.html"
  },
  {
   "id": "m1-d2-12",
   "domain": 2,
   "skill": "2.2.2",
   "type": "single",
   "select": 1,
   "stem": "A company hosts a static website in an S3 bucket in the eu-west-1 Region and serves it through Amazon CloudFront with the custom domain www.example.com. A developer requested a public certificate from AWS Certificate Manager (ACM) in eu-west-1, but the certificate does not appear when the developer edits the distribution. What should the developer do?",
   "options": [
    "Change the certificate's validation method from DNS validation to email validation.",
    "Request a public certificate for the domain in ACM in the US East (N. Virginia) Region.",
    "Issue a private certificate for the domain from AWS Private CA in the eu-west-1 Region.",
    "Attach the certificate to an Application Load Balancer that is set as the origin instead."
   ],
   "answer": [
    1
   ],
   "explanation": "CloudFront is a global service and uses ACM certificates only from the US East (N. Virginia) Region. The developer must request the certificate (or import one) in us-east-1 and then associate it with the distribution along with the alternate domain name. ACM renews public certificates that it issues automatically.",
   "why": [
    "Incorrect: the validation method does not change which Region CloudFront reads certificates from.",
    "Correct: CloudFront can only use ACM certificates that are in us-east-1.",
    "Incorrect: browsers do not trust private certificates for a public website, and the Region is still wrong.",
    "Incorrect: an origin certificate does not secure the connection between viewers and CloudFront for the custom domain."
   ],
   "ref": "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cnames-and-https-requirements.html"
  },
  {
   "id": "m1-d2-13",
   "domain": 2,
   "skill": "2.2.3",
   "type": "single",
   "select": 1,
   "stem": "A healthcare company stores patient documents in Amazon S3. A new rule requires that documents are encrypted before they leave the company's application servers, so that AWS never receives or stores the plaintext. The company still wants to manage the wrapping keys in AWS KMS. Which approach meets this requirement?",
   "options": [
    "Use SSE-KMS with an S3 Bucket Key to lower the number of requests made to AWS KMS.",
    "Use SSE-S3 and add a bucket policy that denies requests where aws:SecureTransport is false.",
    "Use client-side encryption with the AWS Encryption SDK and a KMS key as the wrapping key.",
    "Use SSE-C and provide a key from AWS KMS with each upload request that is sent to S3."
   ],
   "answer": [
    2
   ],
   "explanation": "Client-side encryption means the application encrypts the data before sending it, so AWS stores only ciphertext. The AWS Encryption SDK or the Amazon S3 Encryption Client can use a KMS key to protect the data keys, so the company keeps central key management and auditing. All server-side options, including SSE-C, encrypt the data after S3 has received it.",
   "why": [
    "Incorrect: with server-side encryption, S3 receives the plaintext and encrypts it after it arrives.",
    "Incorrect: TLS protects data in transit, but S3 still receives and encrypts the plaintext.",
    "Correct: data is encrypted inside the application before upload, so only ciphertext is sent to S3.",
    "Incorrect: SSE-C is server-side, so S3 receives the plaintext and the key and performs the encryption."
   ],
   "ref": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingClientSideEncryption.html"
  },
  {
   "id": "m1-d2-14",
   "domain": 2,
   "skill": "2.2.4",
   "type": "single",
   "select": 1,
   "stem": "A Lambda function reads objects from an S3 bucket whose objects are encrypted with SSE-KMS using a customer managed key. The function's execution role allows s3:GetObject on the bucket, but every GetObject call fails with an AccessDenied error. What should the developer do?",
   "options": [
    "Allow kms:Decrypt on the customer managed key for the role in the execution role policy.",
    "Allow kms:GenerateDataKey on the customer managed key for the role in the execution role policy.",
    "Allow s3:GetObjectVersion on the bucket objects for the role in the execution role policy.",
    "Turn on an S3 Bucket Key for the bucket so that S3 decrypts objects without calling KMS."
   ],
   "answer": [
    0
   ],
   "explanation": "When S3 returns an SSE-KMS object, it calls KMS to decrypt the object's data key on behalf of the caller. The caller therefore needs kms:Decrypt on that key, and the key policy must allow it, either directly or by allowing IAM policies to grant access. Without it, S3 returns AccessDenied even though s3:GetObject is allowed. (This assumes the key policy lets IAM policies grant access, which the default key policy does. Otherwise the key policy itself must allow the role.)",
   "why": [
    "Correct: reading an SSE-KMS object requires permission to decrypt with the KMS key as well as s3:GetObject.",
    "Incorrect: GenerateDataKey is needed to upload SSE-KMS objects, not to read them.",
    "Incorrect: this is only needed to read specific object versions and has nothing to do with the KMS key.",
    "Incorrect: a Bucket Key reduces KMS calls but does not remove the need for kms:Decrypt."
   ],
   "ref": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingKMSEncryption.html"
  },
  {
   "id": "m1-d2-15",
   "domain": 2,
   "skill": "2.3.3",
   "type": "multi",
   "select": 3,
   "stem": "A bank is building a customer chatbot on Amazon Bedrock. The chatbot must refuse to give specific investment recommendations, must hide customer phone numbers and account numbers in its responses, and must detect user attempts to override its system instructions. Which THREE Amazon Bedrock Guardrails configurations should the developer use? (Select THREE.)",
   "options": [
    "Turn on the prompt attack category of the content filters for user inputs.",
    "Use sensitive information filters to mask phone numbers and an account-number regex.",
    "Turn on model invocation logging that delivers all requests to Amazon S3.",
    "Add a word filter that blocks a list of profanity terms in the model responses.",
    "Define a denied topic that describes investment recommendations, with sample phrases.",
    "Configure a contextual grounding check that uses a high relevance threshold."
   ],
   "answer": [
    0,
    1,
    4
   ],
   "explanation": "Amazon Bedrock Guardrails provides several policies that can be combined in one guardrail. Denied topics stop the model from engaging with defined subjects such as investment advice. Sensitive information filters detect PII, such as phone numbers, or custom regex matches and either block or mask them. The prompt attack category of the content filters detects jailbreaks and prompt injections in user input.",
   "why": [
    "Correct: the prompt attack filter detects jailbreaks and prompt injection attempts in user input.",
    "Correct: sensitive information filters can block or mask PII types, and custom regex patterns cover formats such as account numbers.",
    "Incorrect: logging records interactions but does not filter or mask anything.",
    "Incorrect: profanity filtering does not address investment advice, PII, or prompt attacks.",
    "Correct: denied topics block subjects the application must not discuss, described in natural language.",
    "Incorrect: grounding checks detect responses that are not supported by source content, which is not one of the requirements."
   ],
   "ref": "https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-components.html"
  },
  {
   "id": "m1-d2-16",
   "domain": 2,
   "skill": "2.3.2",
   "type": "single",
   "select": 1,
   "stem": "An application runs on Amazon EC2 instances in private subnets that have no internet gateway or NAT gateway. It must call the Amazon Bedrock InvokeModel API. Compliance rules require that this traffic does not travel over the public internet. What should the developer do?",
   "options": [
    "Create an interface VPC endpoint for the Bedrock runtime service and turn on private DNS.",
    "Create a gateway VPC endpoint for Amazon Bedrock and add it to the private route tables.",
    "Add a NAT gateway and restrict the instance security group to Amazon Bedrock IP ranges.",
    "Create a VPC peering connection between the application VPC and the Bedrock service VPC."
   ],
   "answer": [
    0
   ],
   "explanation": "Amazon Bedrock supports interface VPC endpoints powered by AWS PrivateLink. Inference calls use the bedrock-runtime endpoint, so the developer creates an interface endpoint for that service in the private subnets. With private DNS turned on, the SDK's default endpoint resolves to private IP addresses, and no internet gateway, NAT device, or public IP address is needed.",
   "why": [
    "Correct: an interface endpoint (AWS PrivateLink) lets the instances reach Bedrock privately over the AWS network.",
    "Incorrect: gateway endpoints are only available for Amazon S3 and DynamoDB.",
    "Incorrect: a NAT gateway sends traffic to the public service endpoint through an internet gateway, which the rules do not allow.",
    "Incorrect: customers cannot peer with an AWS service's VPC; PrivateLink is how services are reached privately."
   ],
   "ref": "https://docs.aws.amazon.com/bedrock/latest/userguide/vpc-interface-endpoints.html"
  },
  {
   "id": "m1-d2-17",
   "domain": 2,
   "skill": "2.3.5",
   "type": "single",
   "select": 1,
   "stem": "A team turned on Amazon Bedrock model invocation logging to a CloudWatch Logs log group to debug its application. The prompts include customer email addresses and national ID numbers, which now appear in the logs. The team must keep logging but hide this data from most readers, and only the security team should be able to see the original values. What should the developer do?",
   "options": [
    "Encrypt the log group with a customer managed KMS key and grant kms:Decrypt to all of the developers.",
    "Set the log group's retention period to one day so the sensitive data is removed more quickly.",
    "Add a CloudWatch Logs data protection policy and grant logs:Unmask only to the security team.",
    "Create a metric filter on the log group that matches the sensitive values and deletes those events."
   ],
   "answer": [
    2
   ],
   "explanation": "CloudWatch Logs data protection policies use managed data identifiers, such as email addresses and national ID numbers, to detect sensitive data and mask it when it is ingested. Users see masked values unless they have the logs:Unmask permission. This keeps model invocation logs useful for debugging while limiting who can see PII.",
   "why": [
    "Incorrect: anyone who can read the logs still sees the plaintext values after decryption.",
    "Incorrect: the data stays visible to every reader during the retention period.",
    "Correct: data protection policies mask matching data as it is ingested, and only principals with logs:Unmask can see it unmasked.",
    "Incorrect: metric filters create metrics from log events; they cannot change or delete events."
   ],
   "ref": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/mask-sensitive-log-data.html"
  },
  {
   "id": "m1-d3-01",
   "domain": 3,
   "skill": "3.1.2",
   "type": "single",
   "select": 1,
   "stem": "A team builds container images in AWS CodeBuild and pushes them to a private Amazon ECR repository with semantic version tags such as v2.3.1. Last week an Amazon ECS service picked up untested code because a developer pushed a local build that reused an existing release tag and silently replaced the image behind it. The team wants a release tag to always refer to the same image. Which action meets this requirement with the least effort?",
   "options": [
    "Add an ECR lifecycle policy that expires any image whose tag matches the release prefix after one day.",
    "Turn on tag immutability for the repository so that any push that reuses an existing tag is rejected.",
    "Turn on scan on push for the repository so that images pushed with a reused tag are flagged as findings.",
    "Configure ECR cross-Region replication so that an unchanged copy of every tag is kept in a second Region."
   ],
   "answer": [
    1
   ],
   "explanation": "With tag immutability turned on, Amazon ECR returns an ImageTagAlreadyExistsException when someone pushes an image with a tag that already exists in the repository. A tag such as v2.3.1 can therefore never be moved to different image content. It is a single repository setting (put-image-tag-mutability with IMMUTABLE), so it needs the least effort.",
   "why": [
    "Incorrect: lifecycle policies only expire images. They do not stop a push from moving a tag, and expiring release images would break deployments.",
    "Correct: immutable tags make ECR reject any push that reuses an existing tag, so a release tag keeps pointing to the same image.",
    "Incorrect: image scanning looks for software vulnerabilities. It does not detect or block tag overwrites.",
    "Incorrect: replication copies each push to the other Region, including the push that overwrote the tag, so the overwrite is not prevented."
   ],
   "ref": "https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-tag-mutability.html",
   "qualifier": "least effort"
  },
  {
   "id": "m1-d3-02",
   "domain": 3,
   "skill": "3.1.2",
   "type": "single",
   "select": 1,
   "stem": "A company's private Amazon ECR repository holds thousands of images. Most are untagged images left behind by CI builds, and storage costs keep rising. The team wants untagged images removed automatically 7 days after they are pushed, and wants only the 20 most recent images tagged with the prefix \"prod\" to be kept. Which solution requires the least operational overhead?",
   "options": [
    "Schedule an Amazon EventBridge rule that invokes a Lambda function to call BatchDeleteImage on matching images.",
    "Turn on tag immutability and change the CI build to delete the previous image right after each new push.",
    "Add an S3 Lifecycle configuration to the Amazon S3 bucket that stores the layers of the ECR repository.",
    "Create an ECR lifecycle policy with an age rule for untagged images and a count rule for \"prod\" images."
   ],
   "answer": [
    3
   ],
   "explanation": "ECR lifecycle policies are managed rules that expire images automatically. A rule with tagStatus untagged, countType sinceImagePushed, and countNumber 7 (days) removes old untagged images. A second rule with tagStatus tagged, tagPrefixList [\"prod\"], countType imageCountMoreThan, and countNumber 20 keeps only the 20 newest prod images. You write no code and run nothing on a schedule.",
   "why": [
    "Incorrect: this works, but you have to write, schedule, and maintain custom code, so it has more overhead than a built-in lifecycle policy.",
    "Incorrect: tag immutability does not delete anything, and adding delete logic to the CI build is custom code that is easy to get wrong.",
    "Incorrect: ECR does not give customers access to a bucket that stores repository layers, so you cannot attach S3 Lifecycle rules.",
    "Correct: an ECR lifecycle policy expresses both the age rule for untagged images and the count rule for prod images, and ECR applies them automatically."
   ],
   "ref": "https://docs.aws.amazon.com/AmazonECR/latest/userguide/lifecycle_policy_examples.html",
   "qualifier": "least operational overhead"
  },
  {
   "id": "m1-d3-03",
   "domain": 3,
   "skill": "3.1.4",
   "type": "single",
   "select": 1,
   "stem": "A developer maintains an order-processing service that runs on AWS Lambda. The developer wants to roll out a new feature flag and some tuning values to production gradually over 30 minutes. The configuration must be checked against a JSON schema before it is deployed, and the change must be reverted automatically if a CloudWatch alarm on the service's error rate goes into ALARM during the rollout. Which approach should the developer use?",
   "options": [
    "Store the values in AWS AppConfig with a validator, gradual deployment, and the alarm as a rollback monitor.",
    "Store the values in Systems Manager Parameter Store as SecureString parameters with an expiration parameter policy.",
    "Store the values in AWS Secrets Manager and turn on automatic rotation with a rotation function every 30 minutes.",
    "Store the values in Lambda environment variables and publish a new function version each time the values change."
   ],
   "answer": [
    0
   ],
   "explanation": "AWS AppConfig is built for deploying application configuration and feature flags safely. Validators (JSON Schema or a Lambda function) check the configuration before it is deployed. A deployment strategy rolls the change out gradually over a set period. CloudWatch alarms set as monitors trigger an automatic rollback when they go into ALARM.",
   "why": [
    "Correct: AppConfig gives you schema validation, gradual deployment strategies, and automatic rollback driven by a CloudWatch alarm.",
    "Incorrect: Parameter Store stores values but has no gradual rollout or alarm-based rollback. Parameter policies only handle expiration and notifications.",
    "Incorrect: Secrets Manager is meant for credentials. Rotation creates new secret values and does not roll out configuration gradually or roll back on alarms.",
    "Incorrect: changing environment variables updates the function's configuration directly, with no schema validation and no alarm-driven rollback of the values."
   ],
   "ref": "https://docs.aws.amazon.com/appconfig/latest/userguide/what-is-appconfig.html"
  },
  {
   "id": "m1-d3-04",
   "domain": 3,
   "skill": "3.1.5",
   "type": "single",
   "select": 1,
   "stem": "A REST API in Amazon API Gateway has dev and prod stages. The Lambda integration uses the function ARN arn:aws:lambda:us-east-1:111122223333:function:orders:${stageVariables.alias}, and each stage sets the alias stage variable to the matching Lambda alias. The dev stage works. Requests to the prod stage return HTTP 500 errors, and the execution logs show \"Invalid permissions on Lambda function.\" What should the developer do to fix the issue?",
   "options": [
    "Add the lambda:InvokeFunction permission to the IAM role that the client application uses when it calls the API.",
    "Redeploy the API to the prod stage so that API Gateway reloads the stage variable value used by the integration.",
    "Add a resource-based policy statement to the orders:prod alias that allows apigateway.amazonaws.com to invoke it.",
    "Add a Lambda authorizer to the prod stage so that the caller's credentials are forwarded to the Lambda function."
   ],
   "answer": [
    2
   ],
   "explanation": "When a stage variable supplies the Lambda function name or alias, API Gateway cannot add the invoke permission for you, so you must configure it on the function yourself. Each alias that a stage can resolve to needs a resource-based policy statement, for example from aws lambda add-permission, that lets the apigateway.amazonaws.com principal invoke it. The dev alias already had that permission, and the prod alias did not.",
   "why": [
    "Incorrect: API Gateway invokes the function as the service principal, so permissions on the client's IAM role do not affect this integration call.",
    "Incorrect: stage variables are stage settings that apply without a redeployment, and a redeployment would not grant the missing invoke permission.",
    "Correct: the prod alias needs its own resource-based permission that lets API Gateway call lambda:InvokeFunction.",
    "Incorrect: authorizers control who can call the API. They do not give API Gateway permission to invoke the backend alias."
   ],
   "ref": "https://docs.aws.amazon.com/apigateway/latest/developerguide/stage-variables.html"
  },
  {
   "id": "m1-d3-05",
   "domain": 3,
   "skill": "3.2.3",
   "type": "multi",
   "select": 2,
   "stem": "A developer is building a Lambda function, defined in an AWS SAM template, that runs when objects are uploaded to an Amazon S3 bucket. Before deploying anything to the AWS account, the developer wants to run the function on a workstation with a realistic S3 put event payload to test the parsing logic. Which TWO commands should the developer use? (Select TWO.)",
   "options": [
    "sam local generate-event s3 put > event.json",
    "sam deploy --guided --parameter-overrides Stage=test",
    "sam sync --watch --stack-name image-processor-dev",
    "sam local invoke ImageProcessor --event event.json",
    "sam logs --name ImageProcessor --stack-name dev --tail"
   ],
   "answer": [
    0,
    3
   ],
   "explanation": "sam local generate-event creates a sample JSON payload for a supported event source, here an S3 put notification, which you can save and edit. sam local invoke then runs the function once in a local container that emulates the Lambda runtime, and the --event (-e) option passes that payload. Nothing is deployed to the AWS account.",
   "why": [
    "Correct: this generates a realistic S3 put event payload that you can save as a test event file.",
    "Incorrect: sam deploy creates or updates a CloudFormation stack in the account, which the developer wants to avoid.",
    "Incorrect: sam sync deploys and syncs changes to the cloud. It does not run the function locally.",
    "Correct: this invokes the function locally with the generated payload as the event.",
    "Incorrect: sam logs fetches CloudWatch Logs from a deployed function, so it needs a deployment first."
   ],
   "ref": "https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/using-sam-cli-local-invoke.html"
  },
  {
   "id": "m1-d3-06",
   "domain": 3,
   "skill": "3.2.2",
   "type": "single",
   "select": 1,
   "stem": "A frontend team needs to start integration testing against a new REST endpoint, GET /inventory/{sku}. The backend service that will implement it is still weeks from completion. The team wants the endpoint to exist in Amazon API Gateway now and to return a fixed sample JSON body with HTTP status 200, without deploying or paying for any backend. What should the developer do?",
   "options": [
    "Create a Lambda function that returns the sample body and connect it to the method with a Lambda proxy integration.",
    "Configure an HTTP proxy integration that forwards each request to a static JSON file hosted on an S3 website.",
    "Enable API caching on the stage and preload the cache with the sample response for GET /inventory/{sku}.",
    "Set the method's integration type to MOCK and return the sample body from the integration response template."
   ],
   "answer": [
    3
   ],
   "explanation": "A mock integration makes API Gateway return a response without sending the request to any backend. The integration request template selects the status code, for example {\"statusCode\": 200}, and the integration response mapping template supplies the sample body. This lets frontend teams build against the API contract before the backend exists, and no backend compute is needed.",
   "why": [
    "Incorrect: this works, but it adds a backend Lambda function to deploy and maintain, which the team wants to avoid.",
    "Incorrect: this still depends on a backend (an S3 website) that has to be created and hosted.",
    "Incorrect: you cannot preload the API Gateway cache, and caching only stores responses that came from a working integration.",
    "Correct: a MOCK integration returns a fixed response built from mapping templates, with no backend involved."
   ],
   "ref": "https://docs.aws.amazon.com/apigateway/latest/developerguide/how-to-mock-integration.html"
  },
  {
   "id": "m1-d3-07",
   "domain": 3,
   "skill": "3.2.4",
   "type": "single",
   "select": 1,
   "stem": "The prod stage of an API Gateway REST API integrates with the unqualified ARN of a Lambda function. A developer saved an untested code change in the Lambda console, and production traffic started running the new code right away. The team wants production to run only code that has been explicitly promoted, while developers keep iterating on the function freely. What should the team do?",
   "options": [
    "Set reserved concurrency on the function so that only one code change at a time can run in the production stage.",
    "Publish a version per release, point a prod alias at it, and integrate the prod stage with the alias.",
    "Create a separate $LATEST qualifier for production and allow only administrators to call UpdateFunctionCode.",
    "Turn on code signing for the function so that any unsigned code change is rejected before production uses it."
   ],
   "answer": [
    1
   ],
   "explanation": "An unqualified ARN resolves to $LATEST, which changes every time the code is saved. A published Lambda version is an immutable snapshot of code and configuration, and an alias is a named pointer to a version that you move only when you promote a release. If the prod stage invokes the prod alias, developers can keep changing $LATEST without affecting production.",
   "why": [
    "Incorrect: reserved concurrency limits how many instances can run at once. It has no effect on which code version runs.",
    "Correct: immutable versions combined with a prod alias give production a stable target that changes only when someone promotes a release.",
    "Incorrect: a function has only one $LATEST, so you cannot create a separate one for production.",
    "Incorrect: code signing checks where code came from. It does not keep a signed but untested change away from production, and it does not create separate environments."
   ],
   "ref": "https://docs.aws.amazon.com/lambda/latest/dg/configuration-aliases.html"
  },
  {
   "id": "m1-d3-08",
   "domain": 3,
   "skill": "3.2.3",
   "type": "single",
   "select": 1,
   "stem": "Several developers on a team test the same Lambda function from the Lambda console. Each developer recreates the same complex JSON test payloads by hand, because saved test events are currently visible only to the person who created them. The team wants every developer in the account to be able to use and edit a common set of test events. What should the team do?",
   "options": [
    "Save the payloads as shareable test events, which Lambda stores in an Amazon EventBridge schema registry.",
    "Store the payloads as environment variables on the function so that each developer can load them in the console.",
    "Keep the payloads as private test events and grant the other developers the lambda:InvokeFunction permission.",
    "Package the payloads in a Lambda layer attached to the function so that the console lists them for each user."
   ],
   "answer": [
    0
   ],
   "explanation": "Private test events are visible only to the user who created them. Shareable test events can be seen and edited by other users in the same account. Lambda stores them as schemas in an EventBridge schema registry named lambda-testevent-schemas, and users need permissions for the schema registry operations to work with them. You can also use them from AWS SAM with sam remote test-event.",
   "why": [
    "Correct: shareable test events are visible to other users in the same account and are stored in an EventBridge schema registry.",
    "Incorrect: environment variables are runtime configuration, and the console does not offer them as test events.",
    "Incorrect: invoke permission does not let other users see someone else's private test events.",
    "Incorrect: layers hold code and dependencies for the runtime. The console does not read test events from them."
   ],
   "ref": "https://docs.aws.amazon.com/lambda/latest/dg/testing-functions.html"
  },
  {
   "id": "m1-d3-09",
   "domain": 3,
   "skill": "3.3.4",
   "type": "single",
   "select": 1,
   "stem": "A team uses AWS CodeDeploy to deploy new versions of a Lambda function behind an alias. For each release, they want 10 percent of invocations to go to the new version first. If no CloudWatch alarm fires within 5 minutes, all remaining traffic should shift to the new version in one step. Which deployment configuration should the team use?",
   "options": [
    "CodeDeployDefault.LambdaLinear10PercentEvery1Minute",
    "CodeDeployDefault.LambdaAllAtOnce",
    "CodeDeployDefault.LambdaCanary10Percent5Minutes",
    "CodeDeployDefault.LambdaLinear10PercentEvery2Minutes"
   ],
   "answer": [
    2
   ],
   "explanation": "A canary configuration shifts traffic in two increments. LambdaCanary10Percent5Minutes sends 10 percent of traffic to the new version, waits five minutes, and then shifts the remaining 90 percent at once. If a configured CloudWatch alarm fires during the wait, CodeDeploy can roll the alias back to the original version.",
   "why": [
    "Incorrect: linear configurations shift 10 percent every minute in equal steps, not a single 10 percent step followed by everything else.",
    "Incorrect: AllAtOnce shifts all traffic immediately, with no 10 percent trial period.",
    "Correct: this canary shifts 10 percent, waits 5 minutes, and then shifts the remaining 90 percent.",
    "Incorrect: this linear configuration shifts 10 percent every two minutes until all traffic has moved."
   ],
   "ref": "https://docs.aws.amazon.com/codedeploy/latest/userguide/deployment-configurations.html"
  },
  {
   "id": "m1-d3-10",
   "domain": 3,
   "skill": "3.3.4",
   "type": "single",
   "select": 1,
   "stem": "A company uses AWS CodeDeploy blue/green deployments for an Amazon ECS service behind an Application Load Balancer that has a production listener and a test listener. The team wants a Lambda function to run automated integration tests against the replacement task set through the test listener and to trigger a rollback if the tests fail, before the production listener sends any traffic to the new tasks. In which AppSpec lifecycle hook should the function be registered?",
   "options": [
    "AfterAllowTestTraffic",
    "BeforeInstall",
    "AfterAllowTraffic",
    "ApplicationStart"
   ],
   "answer": [
    0
   ],
   "explanation": "In an ECS blue/green deployment, AfterAllowTestTraffic runs after the test listener starts sending traffic to the replacement task set, and before production traffic is shifted. A validation function registered there can test the new tasks through the test listener and report Failed to CodeDeploy, which triggers a rollback. For ECS, the hooks run in the order BeforeInstall, AfterInstall, AfterAllowTestTraffic, BeforeAllowTraffic, AfterAllowTraffic.",
   "why": [
    "Correct: this hook runs after the test listener reaches the replacement task set and before any production traffic shifts.",
    "Incorrect: BeforeInstall runs before the replacement task set is created, so there is nothing to test yet.",
    "Incorrect: AfterAllowTraffic runs after production traffic has already moved to the new tasks.",
    "Incorrect: ApplicationStart is a lifecycle event for EC2/On-Premises deployments and is not available for ECS."
   ],
   "ref": "https://docs.aws.amazon.com/codedeploy/latest/userguide/reference-appspec-file-structure-hooks.html"
  },
  {
   "id": "m1-d3-11",
   "domain": 3,
   "skill": "3.3.5",
   "type": "single",
   "select": 1,
   "stem": "An AWS CodePipeline pipeline has Source, Build, DeployToStaging, and DeployToProd stages. The release manager must review the staging environment and explicitly approve each release before it is deployed to production. The release manager also wants an email whenever an approval is waiting. What is the most efficient way to meet these requirements?",
   "options": [
    "Add a CodeBuild action to DeployToProd that polls an S3 bucket until the manager uploads an approval file.",
    "Disable the transition into DeployToProd and have the release manager re-enable it after reviewing staging.",
    "Create an Amazon EventBridge rule that stops the pipeline execution each time DeployToStaging succeeds.",
    "Add a manual approval action before DeployToProd that notifies an SNS topic with an email subscription."
   ],
   "answer": [
    3
   ],
   "explanation": "A CodePipeline manual approval action stops the pipeline at that point until an authorized user approves or rejects it. If you configure the action with an Amazon SNS topic, CodePipeline publishes a notification when the approval is pending, and an email subscription on the topic sends it to the release manager. This is built in and needs no custom code.",
   "why": [
    "Incorrect: a polling CodeBuild action is a custom workaround. It costs build minutes and can time out.",
    "Incorrect: disabling a transition does hold releases, but it does not send a notification and depends on someone remembering to re-enable it.",
    "Incorrect: stopping the execution ends the release, and there is no built-in way to approve it and continue.",
    "Correct: a manual approval action with an SNS notification gates production and emails the approver."
   ],
   "ref": "https://docs.aws.amazon.com/codepipeline/latest/userguide/approvals.html",
   "qualifier": "most efficient"
  },
  {
   "id": "m1-d3-12",
   "domain": 3,
   "skill": "3.3.1",
   "type": "single",
   "select": 1,
   "stem": "A data science team is moving a Python inference function to AWS Lambda. Its dependencies, a machine learning framework and model files, are about 3 GB uncompressed. The team wants every dependency packaged in the deployment artifact, so nothing is downloaded while the function initializes. Which packaging approach should the developer use?",
   "options": [
    "Split the dependencies across five Lambda layers and attach all of the layers to a .zip-based function.",
    "Package the function and its dependencies as a container image in Amazon ECR and deploy it to Lambda.",
    "Upload the .zip deployment package to Amazon S3 first so that the size limit for direct uploads does not apply.",
    "Request a Service Quotas increase for the maximum unzipped deployment package size of .zip-based functions."
   ],
   "answer": [
    1
   ],
   "explanation": "A .zip-based function has a fixed limit of 250 MB unzipped, and that limit includes all of its layers. A Lambda container image can be up to 10 GB uncompressed, including all image layers. A 3 GB set of dependencies fits in a container image stored in Amazon ECR, and it ships with the artifact, so nothing is downloaded at runtime.",
   "why": [
    "Incorrect: the 250 MB unzipped limit covers the function and all of its layers combined, so splitting into layers does not help.",
    "Correct: container images support up to 10 GB, which is enough to package the 3 GB of dependencies with the function.",
    "Incorrect: uploading through S3 only avoids the 50 MB direct upload limit. The 250 MB unzipped limit still applies.",
    "Incorrect: the 250 MB unzipped deployment package size is a fixed quota that cannot be increased."
   ],
   "ref": "https://docs.aws.amazon.com/lambda/latest/dg/images-create.html"
  },
  {
   "id": "m1-d3-13",
   "domain": 3,
   "skill": "3.3.2",
   "type": "multi",
   "select": 2,
   "stem": "A developer runs an Amazon ECS service on AWS Fargate with a desired count of 4 tasks and uses the rolling update (ECS) deployment controller. When the developer deploys a new task definition revision, the service must never run fewer than 4 healthy tasks. If the new tasks repeatedly fail to reach a steady state, the service must automatically return to the last deployment that worked. Which TWO configuration changes meet these requirements? (Select TWO.)",
   "options": [
    "Set minimumHealthyPercent to 50 and maximumPercent to 100 in the deployment configuration.",
    "Set minimumHealthyPercent to 100 and maximumPercent to 200 in the deployment configuration.",
    "Change the deployment controller to EXTERNAL and run every deployment from a custom script.",
    "Set the service's desired count to 0 before registering each new task definition revision.",
    "Turn on the deployment circuit breaker for the service with the rollback option enabled."
   ],
   "answer": [
    1,
    4
   ],
   "explanation": "minimumHealthyPercent sets the lower limit of running, healthy tasks during a rolling update, and maximumPercent sets the upper limit. A value of 100/200 lets ECS start new tasks before it stops old ones, so capacity never drops below 4. The deployment circuit breaker with rollback enabled detects a deployment that cannot reach steady state and rolls the service back to the most recent COMPLETED deployment.",
   "why": [
    "Incorrect: a minimum of 50 percent lets ECS stop half the tasks during the deployment, which breaks the capacity requirement.",
    "Correct: this keeps all 4 tasks running while up to 4 new tasks start alongside them.",
    "Incorrect: an external controller moves deployment logic into custom tooling and does not provide automatic rollback.",
    "Incorrect: scaling to 0 causes a full outage during each deployment.",
    "Correct: the circuit breaker with rollback automatically returns the service to the last completed deployment when the new one fails."
   ],
   "ref": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-circuit-breaker.html"
  },
  {
   "id": "m1-d3-14",
   "domain": 3,
   "skill": "3.3.6",
   "type": "single",
   "select": 1,
   "stem": "A company runs a web application in a load-balanced AWS Elastic Beanstalk environment. For each new application version, the team requires that full capacity is maintained throughout the deployment, that existing instances are never modified, and that a failed deployment can be undone quickly by terminating only the new instances. Which deployment policy should the team choose?",
   "options": [
    "Rolling",
    "All at once",
    "Immutable",
    "Rolling with an additional batch"
   ],
   "answer": [
    2
   ],
   "explanation": "An immutable deployment launches a full set of new instances in a temporary Auto Scaling group and moves them into the environment only after they pass health checks. The original instances keep serving traffic and are never changed. If the deployment fails, Elastic Beanstalk terminates only the new instances, so rollback is fast and safe.",
   "why": [
    "Incorrect: rolling deploys to existing instances in batches, which reduces capacity and modifies the original instances.",
    "Incorrect: all at once updates every existing instance at the same time and can cause a short outage.",
    "Correct: immutable keeps full capacity, never touches the original instances, and rolls back by terminating the new ones.",
    "Incorrect: this keeps full capacity, but it still deploys the new version to existing instances in batches."
   ],
   "ref": "https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features.rolling-version-deploy.html"
  },
  {
   "id": "m1-d4-01",
   "domain": 4,
   "skill": "4.1.3",
   "type": "single",
   "select": 1,
   "stem": "A Lambda function writes a log line that contains the text \"ERROR\" whenever a request fails. An on-call developer needs a CloudWatch Logs Insights query that shows how many error lines were logged in each 5-minute interval during the last 6 hours, to see when the failures started. Which query should the developer run?",
   "options": [
    "fields @timestamp | filter @message = \"ERROR\" | sort @timestamp desc | limit 5",
    "stats count(*) by @logStream | filter @message like /ERROR/ | bin(5m)",
    "filter @message like /ERROR/ | stats count(*) as errors by bin(5m)",
    "fields @message | parse @message \"ERROR *\" as errors | limit 300"
   ],
   "answer": [
    2
   ],
   "explanation": "The filter command with like and a regular expression keeps only the log events whose message contains ERROR. The stats command with count(*) grouped by bin(5m) then counts those events in 5-minute buckets, which shows when the error rate rose. You set the 6-hour time range in the Logs Insights time selector.",
   "why": [
    "Incorrect: = \"ERROR\" matches only messages that are exactly ERROR, and the query lists 5 raw events instead of counting by interval.",
    "Incorrect: the commands are in the wrong order (filter runs after stats), and bin() is a function used inside stats, not a command on its own.",
    "Correct: this filters error lines and counts them in 5-minute bins.",
    "Incorrect: parse extracts a field from each line, but nothing counts the events or groups them by time interval."
   ],
   "ref": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CWL_QuerySyntax-examples.html"
  },
  {
   "id": "m1-d4-02",
   "domain": 4,
   "skill": "4.1.2",
   "type": "single",
   "select": 1,
   "stem": "A developer instruments an order service with AWS X-Ray. Support engineers need to find all traces for a specific customer ID and payment provider by using filter expressions. The developer also wants to attach the full order payload, a nested JSON object, to each trace for troubleshooting, but nobody needs to search on it. How should the developer record this data?",
   "options": [
    "Record the customer ID and payment provider as annotations, and record the order payload as metadata.",
    "Record the customer ID and payment provider as metadata, and record the order payload as an annotation.",
    "Record all three values as metadata, because X-Ray indexes metadata values for use in filter expressions.",
    "Record all three values as annotations, because annotations can store objects and lists of any size or type."
   ],
   "answer": [
    0
   ],
   "explanation": "Annotations are key-value pairs with string, number, or Boolean values. X-Ray indexes them (up to 50 per trace), so you can use them in filter expressions and GetTraceSummaries. Metadata can hold values of any type, including objects and lists, but it is not indexed. That makes metadata the right place for a large payload that you only need to read in the trace details.",
   "why": [
    "Correct: searchable values belong in annotations, and the nested payload that nobody searches on belongs in metadata.",
    "Incorrect: metadata is not indexed, so customer ID and payment provider could not be used in filters, and annotations cannot hold nested objects.",
    "Incorrect: X-Ray does not index metadata, so filter expressions cannot use it.",
    "Incorrect: annotations accept only simple string, number, or Boolean values, not nested objects."
   ],
   "ref": "https://docs.aws.amazon.com/xray/latest/devguide/xray-concepts.html"
  },
  {
   "id": "m1-d4-03",
   "domain": 4,
   "skill": "4.1.4",
   "type": "multi",
   "select": 2,
   "stem": "A developer creates an AWS CloudFormation stack in a test account. Stack creation fails, the stack rolls back, and by the time the developer looks, the resources that were created have already been deleted, which makes the failure hard to investigate. Which TWO actions will help the developer find the root cause? (Select TWO.)",
   "options": [
    "Review the stack events for the first resource with a CREATE_FAILED status and read its status reason.",
    "Turn on termination protection for the stack so that resources are kept after a failed stack creation.",
    "Create the stack again with the Preserve successfully provisioned resources option (--disable-rollback).",
    "Run the continue-update-rollback command so that creation resumes from the resource that failed.",
    "Add a DeletionPolicy of Snapshot to every resource so that CloudFormation can restore them afterward."
   ],
   "answer": [
    0,
    2
   ],
   "explanation": "The stack events list each resource operation in order. The first CREATE_FAILED event usually shows the original error, while later failures are often side effects of the rollback. Creating the stack again with the stack failure option set to preserve successfully provisioned resources (--disable-rollback or --on-failure DO_NOTHING) leaves the resources in place, so the developer can inspect them and then retry or roll back.",
   "why": [
    "Correct: the status reason on the first CREATE_FAILED event usually identifies the root cause.",
    "Incorrect: termination protection stops someone from deleting the stack. It does not stop the automatic rollback after a failed create.",
    "Correct: turning off rollback keeps the provisioned resources so the developer can investigate them.",
    "Incorrect: continue-update-rollback is for stacks stuck in UPDATE_ROLLBACK_FAILED. It does not apply to a failed stack creation.",
    "Incorrect: snapshots apply only to some resource types and keep data, not a working environment to debug, so they do not explain the failure."
   ],
   "ref": "https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/stack-failure-options.html"
  },
  {
   "id": "m1-d4-04",
   "domain": 4,
   "skill": "4.1.1",
   "type": "single",
   "select": 1,
   "stem": "A batch application invokes a Lambda function synchronously through the AWS SDK. During peak hours, some calls fail with TooManyRequestsException. In CloudWatch, the function's Throttles metric rises while ConcurrentExecutions levels off at exactly 50, the reserved concurrency set on the function. The account has plenty of unreserved concurrency, and the Duration and Errors metrics look normal. Which action most directly resolves the failures?",
   "options": [
    "Increase the function's memory so that each invocation finishes sooner and frees its slot faster.",
    "Increase the function's timeout so that throttled invocations wait longer before they fail.",
    "Configure provisioned concurrency of 100 on an alias of the function to absorb the peak traffic.",
    "Raise the function's reserved concurrency to a value that covers the peak concurrent demand."
   ],
   "answer": [
    3
   ],
   "explanation": "Reserved concurrency guarantees capacity for a function and also caps it. ConcurrentExecutions leveling off at the reserved value while Throttles rises shows that the function is hitting its own cap, not the account limit. Raising the reserved concurrency, which the unused account concurrency allows, removes the throttling.",
   "why": [
    "Incorrect: Duration is already normal, and the bottleneck is the concurrency cap, not how fast each invocation runs.",
    "Incorrect: Lambda rejects throttled invocations before they run, so the function timeout has no effect on them.",
    "Incorrect: provisioned concurrency cannot exceed the function's reserved concurrency, so it cannot raise the cap of 50.",
    "Correct: raising the reserved concurrency lifts the per-function cap that is causing the throttles."
   ],
   "ref": "https://docs.aws.amazon.com/lambda/latest/dg/configuration-concurrency.html",
   "qualifier": "most directly"
  },
  {
   "id": "m1-d4-05",
   "domain": 4,
   "skill": "4.2.2",
   "type": "single",
   "select": 1,
   "stem": "A developer wants a Lambda function to publish a custom CloudWatch metric named OrderValue, with Region and SalesChannel dimensions, on every invocation. The function is latency-sensitive, so the developer does not want to add synchronous calls to the CloudWatch API, and the individual order values must stay queryable in the logs. What is the most efficient way to emit the metric?",
   "options": [
    "Call the PutMetricData API at the end of each invocation with the OrderValue data point.",
    "Write each value to the logs in CloudWatch Embedded Metric Format with the dimensions.",
    "Create a metric filter that counts the log lines that contain the text \"OrderValue\".",
    "Turn on CloudWatch Lambda Insights so that OrderValue is collected as a built-in metric."
   ],
   "answer": [
    1
   ],
   "explanation": "With Embedded Metric Format (EMF), the function writes a structured JSON log entry that includes an _aws metadata block, and CloudWatch extracts the metrics from it asynchronously. No synchronous API call is added to the invocation. The full log event, including the dimensions and the value, stays in CloudWatch Logs where Logs Insights can query it.",
   "why": [
    "Incorrect: PutMetricData is a synchronous API call that adds latency to each invocation and does not keep the raw values in the logs.",
    "Correct: EMF publishes custom metrics with dimensions from log output, with no extra API calls, and keeps the raw events queryable.",
    "Incorrect: counting matching lines records how many there are, not the order amounts, so the OrderValue values are lost.",
    "Incorrect: Lambda Insights collects system-level metrics such as memory and CPU. It does not collect business values defined by the application."
   ],
   "ref": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Embedded_Metric_Format.html",
   "qualifier": "most efficient"
  },
  {
   "id": "m1-d4-06",
   "domain": 4,
   "skill": "4.2.1",
   "type": "single",
   "select": 1,
   "stem": "A team's Lambda functions write free-form text log lines, and engineers struggle to filter CloudWatch Logs by fields such as requestId, userId, and log level. The team wants every log entry to be a JSON object so that CloudWatch Logs Insights discovers the fields automatically. The team also wants to drop DEBUG entries in production without changing code. What should the developer do?",
   "options": [
    "Create a subscription filter that streams each log group to Amazon OpenSearch Service so that it can parse the fields.",
    "Add a metric filter for each field so that its values become CloudWatch metric dimensions that can be queried.",
    "Set each function's log format to JSON, log objects that contain the fields, and set the application log level.",
    "Turn on X-Ray active tracing so that each log line is converted into a trace segment that can be searched."
   ],
   "answer": [
    2
   ],
   "explanation": "Lambda advanced logging controls let you set a function's log format to JSON, so its output is a structured JSON object that Logs Insights indexes automatically. With JSON format, you can also set the application log level and system log level, and Lambda drops entries below that level (such as DEBUG) without any code change.",
   "why": [
    "Incorrect: streaming to OpenSearch adds infrastructure and cost, and it does not make the log entries structured or filter them by level.",
    "Incorrect: metric filters produce numeric metrics. They do not make the log events structured or searchable by field.",
    "Correct: the JSON log format gives structured, auto-discovered fields, and log-level filtering removes DEBUG entries through configuration.",
    "Incorrect: tracing records request timing. It does not change the log format or filter log lines."
   ],
   "ref": "https://docs.aws.amazon.com/lambda/latest/dg/monitoring-cloudwatchlogs-logformat.html"
  },
  {
   "id": "m1-d4-07",
   "domain": 4,
   "skill": "4.2.3",
   "type": "single",
   "select": 1,
   "stem": "A team wants to email its on-call distribution list whenever an AWS CodeDeploy deployment in the production deployment group succeeds or fails. The team does not want to write or maintain any custom code for these notifications. Which solution meets these requirements?",
   "options": [
    "Create an EventBridge rule that matches CodeDeploy deployment state-change events and targets an SNS topic.",
    "Create a CloudWatch alarm on a CodeDeploy DeploymentSuccess metric and send the alarm notifications to SNS.",
    "Turn on AWS CloudTrail data events for CodeDeploy and configure CloudTrail to email the team for each event.",
    "Register a Lambda function in the AfterAllowTraffic hook that sends an email through the Amazon SES API."
   ],
   "answer": [
    0
   ],
   "explanation": "CodeDeploy sends deployment and instance state-change events to Amazon EventBridge. A rule that matches deployment SUCCESS and FAILURE states can target an Amazon SNS topic directly, and an email subscription on the topic delivers the notifications. You write no code. A CodeDeploy trigger that points to an SNS topic would also work.",
   "why": [
    "Correct: an EventBridge rule on CodeDeploy state-change events with an SNS target sends the notifications without code.",
    "Incorrect: CodeDeploy does not publish a DeploymentSuccess metric to CloudWatch that an alarm could watch.",
    "Incorrect: CloudTrail records API activity and cannot send emails per event, and deployment results are not delivered as data events.",
    "Incorrect: this needs custom code, and a hook that runs only during a successful traffic shift cannot report failed deployments."
   ],
   "ref": "https://docs.aws.amazon.com/codedeploy/latest/userguide/monitoring-cloudwatch-events.html"
  },
  {
   "id": "m1-d4-08",
   "domain": 4,
   "skill": "4.2.4",
   "type": "multi",
   "select": 2,
   "stem": "A Lambda function invoked through Amazon API Gateway reads from a DynamoDB table and calls a third-party HTTP API. Users report slow responses. The developer wants a trace map and trace timelines that show how long each downstream call takes. The function's execution role already allows it to send trace data to AWS X-Ray. Which TWO actions should the developer take? (Select TWO.)",
   "options": [
    "Install the X-Ray daemon and run it as a background process from inside the function code.",
    "Turn on active tracing in the function configuration so that invocations are sampled.",
    "Turn on AWS CloudTrail data events for the Lambda function and for the DynamoDB table.",
    "Instrument the AWS SDK and HTTP clients with the X-Ray SDK or AWS Distro for OpenTelemetry.",
    "Turn on detailed CloudWatch metrics for the API Gateway stage that invokes the function."
   ],
   "answer": [
    1,
    3
   ],
   "explanation": "Active tracing makes Lambda sample incoming requests and record segments for the function. Lambda already runs the X-Ray daemon for you. To see each DynamoDB and HTTP call as its own subsegment with timing, the code must instrument those clients with the X-Ray SDK or with AWS Distro for OpenTelemetry (ADOT).",
   "why": [
    "Incorrect: Lambda runs the X-Ray daemon for you when tracing is on, so you do not install it yourself.",
    "Correct: active tracing makes Lambda create and send trace segments for the invocations.",
    "Incorrect: CloudTrail data events log API activity for auditing. They do not show the latency of each call within a request.",
    "Correct: instrumenting the SDK and HTTP clients produces a timed subsegment for each downstream call.",
    "Incorrect: detailed stage metrics show API-level latency but cannot break down the time spent on calls inside the function."
   ],
   "ref": "https://docs.aws.amazon.com/lambda/latest/dg/services-xray.html"
  },
  {
   "id": "m1-d4-09",
   "domain": 4,
   "skill": "4.3.1",
   "type": "single",
   "select": 1,
   "stem": "A Node.js Lambda function behind API Gateway serves a mobile app. Every weekday at 08:00 traffic jumps sharply, and users see multi-second latency on the first requests because of cold starts. Traffic is low for the rest of the day, and the team wants to keep costs as low as possible. What should the developer do?",
   "options": [
    "Set reserved concurrency on the function equal to the expected peak number of concurrent requests.",
    "Configure provisioned concurrency on an alias and use scheduled scaling to raise it before the peak.",
    "Increase the function's memory to the maximum so that initialization code runs with more CPU available.",
    "Create an EventBridge rule that invokes the function once a minute to keep one execution environment warm."
   ],
   "answer": [
    1
   ],
   "explanation": "Provisioned concurrency keeps execution environments initialized ahead of time, which removes cold-start latency for the requests they serve. It must be set on a published version or alias, not on $LATEST. For predictable peaks, Application Auto Scaling scheduled scaling can raise provisioned concurrency just before 08:00 and lower it afterward, so the team pays for it only during the peak.",
   "why": [
    "Incorrect: reserved concurrency sets aside and caps capacity, but it does not pre-initialize any environments, so cold starts continue.",
    "Correct: scheduled provisioned concurrency pre-warms environments only around the predictable peak, which balances latency and cost.",
    "Incorrect: more memory can shorten initialization a little, but every new environment still has a cold start and each invocation costs more.",
    "Incorrect: a single warm environment cannot absorb a sharp spike that needs many concurrent environments."
   ],
   "ref": "https://docs.aws.amazon.com/lambda/latest/dg/provisioned-concurrency.html"
  },
  {
   "id": "m1-d4-10",
   "domain": 4,
   "skill": "4.3.2",
   "type": "single",
   "select": 1,
   "stem": "A Lambda function that resizes images is configured with 256 MB of memory. CloudWatch shows that the maximum memory used is about 180 MB, but the average duration is 9 seconds, and profiling shows the work is CPU-bound. The team wants to reduce the duration and, if possible, the cost per invocation. What should the developer do?",
   "options": [
    "Keep the current memory setting, because the function does not use all of the memory it already has.",
    "Increase the function timeout and configure provisioned concurrency to avoid cold starts during processing.",
    "Increase the ephemeral storage for /tmp so that the function can process images on disk more quickly.",
    "Increase the memory setting, which also allocates proportionally more CPU, and compare duration and cost."
   ],
   "answer": [
    3
   ],
   "explanation": "Lambda allocates CPU in proportion to configured memory, and at 1,769 MB a function gets the equivalent of one full vCPU. A CPU-bound function at 256 MB is CPU-starved even though it has memory to spare. Raising memory often shortens the duration enough that the cost per invocation stays the same or drops. Test several settings and compare duration and cost to find the best value.",
   "why": [
    "Incorrect: low memory use does not mean the setting is right. For CPU-bound work, the CPU that comes with more memory is what matters.",
    "Incorrect: a longer timeout and provisioned concurrency do not make the CPU-bound processing run any faster.",
    "Incorrect: more /tmp space adds storage, not CPU, and storage is not the bottleneck here.",
    "Correct: more memory brings proportionally more CPU, which shortens CPU-bound runs and can lower the total cost."
   ],
   "ref": "https://docs.aws.amazon.com/lambda/latest/dg/configuration-memory.html"
  },
  {
   "id": "m1-d4-11",
   "domain": 4,
   "skill": "4.3.3",
   "type": "multi",
   "select": 3,
   "stem": "An application on Amazon EC2 instances consumes messages from an Amazon SQS standard queue. Monitoring shows a very high number of ReceiveMessage calls that return no messages, and each call retrieves at most one message. Some messages are processed twice, because processing takes about 90 seconds while the queue uses the default visibility timeout. Which THREE changes will reduce cost and duplicate processing? (Select THREE.)",
   "options": [
    "Set the queue's ReceiveMessageWaitTimeSeconds attribute to 20 to enable long polling.",
    "Turn the queue into a delay queue by setting DelaySeconds to 90 on the queue.",
    "Set MaxNumberOfMessages to 10 on each ReceiveMessage call and delete messages in batches.",
    "Reduce the queue's message retention period so that unprocessed messages expire sooner.",
    "Increase the visibility timeout to a value longer than the time it takes to process a message.",
    "Reduce the visibility timeout to 0 so that other consumers can retry the message right away."
   ],
   "answer": [
    0,
    2,
    4
   ],
   "explanation": "Long polling with a wait time of up to 20 seconds cuts down on empty responses, which reduces the number of billed requests. Receiving up to 10 messages per call and deleting them in batches reduces API calls further. The default visibility timeout is 30 seconds, so a message that takes about 90 seconds to process becomes visible again and another consumer receives it. Setting the timeout above the processing time stops that duplicate delivery.",
   "why": [
    "Correct: long polling removes most of the empty ReceiveMessage responses and the cost that comes with them.",
    "Incorrect: a delay queue only hides new messages for a while when they first arrive. It does not affect empty receives or redelivery after a receive.",
    "Correct: batching up to 10 messages per receive and delete cuts the number of API requests.",
    "Incorrect: a shorter retention period risks losing messages and does nothing about empty receives or duplicates.",
    "Correct: a visibility timeout longer than the processing time stops messages from becoming visible again while they are still being processed.",
    "Incorrect: a timeout of 0 makes messages visible to other consumers right away, which causes even more duplicate processing."
   ],
   "ref": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-short-and-long-polling.html"
  },
  {
   "id": "m1-d4-12",
   "domain": 4,
   "skill": "4.3.3",
   "type": "single",
   "select": 1,
   "stem": "When an order is placed, an order service must notify three independent consumers: billing, shipping, and analytics. Each consumer processes messages at its own pace, must be able to retry failures without affecting the others, and must not lose messages if it is unavailable for several hours. The order service should publish each event only once. Which architecture meets these requirements?",
   "options": [
    "Publish each event to an Amazon SNS topic with a separate Amazon SQS queue subscribed per consumer.",
    "Send each event to a single Amazon SQS queue that all three consumers poll and process messages from.",
    "Publish each event to an Amazon SNS topic and subscribe each consumer's HTTPS endpoint to it directly.",
    "Send each event to a single SQS FIFO queue and use a different message group ID for each consumer."
   ],
   "answer": [
    0
   ],
   "explanation": "In the SNS-to-SQS fan-out pattern, the publisher sends one message to the topic, and SNS delivers a copy to every subscribed queue. Each consumer has its own durable queue. It can work through messages at its own rate, retry them independently (with its own dead-letter queue), and catch up after an outage without affecting the other consumers.",
   "why": [
    "Correct: SNS fan-out to one SQS queue per consumer gives each consumer a durable, independent copy of every event.",
    "Incorrect: on a single shared queue, each message goes to only one consumer, so the other two never see it.",
    "Incorrect: if an HTTPS endpoint is down for hours, SNS can exhaust its delivery retries, and the consumer cannot buffer messages at its own pace.",
    "Incorrect: message group IDs control ordering. Each message is still consumed only once, by whichever consumer receives it."
   ],
   "ref": "https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html"
  },
  {
   "id": "m1-d4-13",
   "domain": 4,
   "skill": "4.3.4",
   "type": "single",
   "select": 1,
   "stem": "An application uses an Amazon ElastiCache cluster in front of an Amazon RDS for PostgreSQL database and caches product items with a lazy-loading strategy. Users report that product prices sometimes look outdated long after they are changed in the database, because the old items stay in the cache. Product data is read far more often than it is written. Which change will most effectively keep cached prices current?",
   "options": [
    "Replace ElastiCache with Amazon DynamoDB Accelerator (DAX) placed in front of the RDS database.",
    "Move to larger ElastiCache nodes so that more product items fit in the cache at the same time.",
    "Add write-through so the cache is updated on every database write, and set a TTL on cached items.",
    "Remove the TTL from cached items so that they are evicted only when the cache runs out of memory."
   ],
   "answer": [
    2
   ],
   "explanation": "With lazy loading alone, the cache is filled only on a miss, so an item that changes in the database can stay stale until it expires or is evicted. Write-through updates the cache every time the application writes to the database, so readers see current prices. A TTL bounds staleness for any updates that bypass the write path and evicts items that are never read.",
   "why": [
    "Incorrect: DAX is a cache for DynamoDB only and cannot sit in front of an RDS PostgreSQL database.",
    "Incorrect: larger nodes add capacity but do nothing about stale entries for items that have changed.",
    "Correct: write-through keeps cached items in step with writes, and a TTL limits how long any stale data can survive.",
    "Incorrect: without a TTL, stale items stay in the cache longer, which makes the problem worse."
   ],
   "ref": "https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Strategies.html",
   "qualifier": "most effectively"
  },
  {
   "id": "m1-d4-14",
   "domain": 4,
   "skill": "4.3.4",
   "type": "single",
   "select": 1,
   "stem": "A product catalog API is served through an Amazon CloudFront distribution, and the cache hit ratio is below 10 percent. Analysis shows that clients send many different User-Agent headers and tracking query strings, such as utm_source, that the origin ignores. The origin uses only the category query string to build its responses. What should the developer do to improve the cache hit ratio?",
   "options": [
    "Forward all headers and query strings to the origin so that CloudFront can recognize identical responses.",
    "Use a cache policy whose cache key includes only the category query string and no extra headers.",
    "Lower the default TTL on the distribution so that cached objects are refreshed from the origin more often.",
    "Create an invalidation for the /* path after each deployment so that the cached objects always stay fresh."
   ],
   "answer": [
    1
   ],
   "explanation": "CloudFront stores a separate cached object for each unique cache key. Including values that the origin ignores, such as User-Agent or utm_source, splits identical responses into many cache entries. A cache policy that puts only the category query string in the cache key lets requests that differ only in those ignored values share one cached object, which raises the hit ratio.",
   "why": [
    "Incorrect: forwarding everything adds every header and query string to the cache key, which lowers the hit ratio even further.",
    "Correct: a cache key with only the values the origin actually uses produces far more cache hits.",
    "Incorrect: a shorter TTL makes objects expire sooner, which lowers the hit ratio.",
    "Incorrect: invalidations remove objects from the cache. They do not fix the fragmented cache key."
   ],
   "ref": "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/understanding-the-cache-key.html"
  }
 ]
};
