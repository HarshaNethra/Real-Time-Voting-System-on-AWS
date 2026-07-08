// Function 1: Vote Function
// Trigger: API Gateway (POST /vote), Cognito User Pool authorizer attached
// Table: Votes  (PK: VoteID)
//
// Duplicate-vote prevention: VoteID is deterministically built as
// "<pollId>#<userId>", and the PutItem uses a ConditionExpression so a
// second vote from the same user on the same poll is rejected instead of
// overwriting the first one.

const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, PutCommand, GetCommand } = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({});
const ddb = DynamoDBDocumentClient.from(client);

const VOTES_TABLE = process.env.VOTES_TABLE || "Votes";
const POLL_TABLE = process.env.POLL_TABLE || "Poll";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type,Authorization",
  "Access-Control-Allow-Methods": "OPTIONS,POST"
};

exports.handler = async (event) => {
  try {
    if (event.httpMethod === "OPTIONS") {
      return response(200, {});
    }

    const body = JSON.parse(event.body || "{}");
    const { pollId, option } = body;

    if (!pollId || !option) {
      return response(400, { status: "Error", message: "pollId and option are required" });
    }

    // Cognito User Pool authorizer puts verified claims here
    const claims = event.requestContext?.authorizer?.claims;
    const userId = claims?.sub;
    if (!userId) {
      return response(401, { status: "Error", message: "Unauthorized" });
    }

    // Optional but cheap: confirm the option actually belongs to this poll
    const poll = await ddb.send(new GetCommand({
      TableName: POLL_TABLE,
      Key: { PollID: pollId }
    }));

    if (poll.Item && Array.isArray(poll.Item.Options) && !poll.Item.Options.includes(option)) {
      return response(400, { status: "Error", message: "Invalid option for this poll" });
    }

    const voteId = `${pollId}#${userId}`;

    await ddb.send(new PutCommand({
      TableName: VOTES_TABLE,
      Item: {
        VoteID: voteId,
        UserID: userId,
        PollID: pollId,
        Option: option,
        Timestamp: new Date().toISOString()
      },
      // Fails if this user already has a vote recorded for this poll
      ConditionExpression: "attribute_not_exists(VoteID)"
    }));

    return response(200, { status: "Success" });

  } catch (err) {
    if (err.name === "ConditionalCheckFailedException") {
      return response(409, { status: "Error", message: "You have already voted on this poll" });
    }
    console.error(err);
    return response(500, { status: "Error", message: "Internal server error" });
  }
};

function response(statusCode, bodyObj) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
    body: JSON.stringify(bodyObj)
  };
}
