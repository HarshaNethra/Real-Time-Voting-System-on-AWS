// "CountVotes" Function (Phase 5)
// Trigger: DynamoDB Streams on the Votes table (NEW_IMAGE, on INSERT)
// Table: VoteCount (PK: PollID, SK: Option)
//
// Every time a new vote lands in the Votes table, this atomically
// increments the matching (PollID, Option) counter in VoteCount using
// an ADD update - which also creates the item with Count = 1 the first
// time a given option is voted for.

const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, UpdateCommand } = require("@aws-sdk/lib-dynamodb");
const { unmarshall } = require("@aws-sdk/util-dynamodb");

const client = new DynamoDBClient({});
const ddb = DynamoDBDocumentClient.from(client);

const VOTE_COUNT_TABLE = process.env.VOTE_COUNT_TABLE || "VoteCount";

exports.handler = async (event) => {
  for (const record of event.Records) {
    // Only react to new votes being created, not edits/deletes
    if (record.eventName !== "INSERT") continue;

    const newVote = unmarshall(record.dynamodb.NewImage);
    const { PollID, Option } = newVote;

    if (!PollID || !Option) {
      console.warn("Skipping stream record missing PollID/Option:", newVote);
      continue;
    }

    try {
      await ddb.send(new UpdateCommand({
        TableName: VOTE_COUNT_TABLE,
        Key: { PollID, Option },
        UpdateExpression: "ADD #count :incr",
        ExpressionAttributeNames: { "#count": "Count" },
        ExpressionAttributeValues: { ":incr": 1 }
      }));
    } catch (err) {
      // Log and continue so one bad record doesn't block the rest of the batch
      console.error(`Failed to update count for ${PollID}/${Option}:`, err);
    }
  }

  return { status: "processed", records: event.Records.length };
};
