// ======================================================
// FILL THESE IN with your own AWS values before deploying
// ======================================================
const CONFIG = {
  // AWS region your User Pool lives in, e.g. "ap-south-1"
  REGION: "us-east-1",

  // Cognito App Client ID (public client - no client secret)
  CLIENT_ID: "uth8u93opmm5sv01bjpletvs5",

  // API Gateway invoke URL, e.g. "https://abc123.execute-api.ap-south-1.amazonaws.com/prod"
  API_BASE_URL: "https://tpcmfbp2ng.execute-api.us-east-1.amazonaws.com/prod",

  // The poll this simple demo votes on
  POLL_ID: 1,
  OPTIONS: ["Amazon AWS", "Microsoft Azure", "Google Cloud"]
};
