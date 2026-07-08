// Function 2: Results Function
// Trigger: API Gateway (GET /results?pollId=...)
// Table: VoteCount (PK: PollID, SK: Option)
//
// This just reads the already-aggregated counts that the CountVotes
// function (triggered by DynamoDB Streams) keeps up to date - no scanning
// or counting happens here, which keeps this function fast and cheap.

const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, QueryCommand } = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({});
const ddb = DynamoDBDocumentClient.from(client);

const VOTE_COUNT_TABLE = process.env.VOTE_COUNT_TABLE || "VoteCount";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type,Authorization",
  "Access-Control-Allow-Methods": "OPTIONS,GET"
};

exports.handler = async (event) => {
  try {
    if (event.httpMethod === "OPTIONS") {
      return response(200, {});
    }

    const pollId = Number(event.queryStringParameters?.pollId);
    if (!pollId) {
      return response(400, { message: "pollId query parameter is required" });
    }

    const result = await ddb.send(new QueryCommand({
      TableName: VOTE_COUNT_TABLE,
      KeyConditionExpression: "PollID = :pollId",
      ExpressionAttributeValues: { ":pollId": pollId }
    }));

    // Turn [{Option, Count}, ...] into { "Option A": 3, "Option B": 5 }
    const counts = {};
    for (const item of result.Items || []) {
      counts[item.Option] = item.Count || 0;
    }

    return response(200, counts);

  } catch (err) {
    console.error(err);
    return response(500, { message: "Internal server error" });
  }
};

function response(statusCode, bodyObj) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
    body: JSON.stringify(bodyObj)
  };
}
