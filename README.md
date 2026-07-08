# Real-time Scalable Voting System on AWS

A cloud-native online polling system built entirely on AWS using a serverless architecture, enabling secure authentication, live vote casting, and near real-time results.

## Table of Contents

- [Description](#description)
- [Features](#features)
- [AWS Services Used](#aws-services-used)
- [Architecture Diagram](#architecture-diagram)
- [Screenshots](#screenshots)
- [API Documentation](#api-documentation)
- [Security](#security)
- [Learning Outcomes](#learning-outcomes)
- [Future Improvements](#future-improvements)
- [Live Demo](#live-demo)
- [Author](#author)

## Description

This project is a cloud-native online polling system built entirely on AWS using a serverless architecture. It enables users to securely register and log in through Amazon Cognito, cast their votes on a poll, and view live voting results through a web application hosted on Amazon EC2. Instead of relying on a traditional backend server, the application uses AWS Lambda functions to process user requests, while Amazon DynamoDB stores poll data and vote records. The communication between frontend and Lambda functions happens through API Gateway. DynamoDB Streams automatically trigger a Lambda function whenever a new vote is recorded, ensuring that vote counts are updated in near real time.

## Features

- Secure user authentication using Amazon Cognito.
- Static web application hosted on Amazon EC2 with Nginx.
- Serverless backend implemented using AWS Lambda.
- REST API communication through Amazon API Gateway.
- Poll and vote data stored in Amazon DynamoDB.
- Automatic vote count updates using DynamoDB Streams.
- Near real-time display of voting results.
- Designed to operate within the AWS Free Tier.

## AWS Services Used

| Service | Purpose |
|---|---|
| **Amazon EC2** | Hosts the static web application using Nginx. |
| **Amazon Cognito** | Provides secure user authentication and authorization. |
| **Amazon API Gateway** | Exposes REST APIs for communication between the frontend and Lambda functions. |
| **AWS Lambda** | Processes vote submissions and retrieves poll results. |
| **Amazon DynamoDB** | Stores poll details, user votes, and vote counts. |
| **DynamoDB Streams** | Triggers automatic vote count updates whenever a new vote is recorded. |

## Architecture Diagram

![Architecture Diagram](./architecture/architecture-diagram.png)

## Screenshots

Screenshots of the application are available in the [`/screenshots`](./screenshots) folder of this repository.

## API Documentation

### Base URL

```
https://tpcmfbp2ng.execute-api.us-east-1.amazonaws.com/prod
```

---

### 1. Submit Vote API

**Endpoint**

```
POST /vote
```

**Description**

Stores the user's vote in the DynamoDB Votes table.

**Request Headers**

```
Authorization: Bearer <JWT Token>
Content-Type: application/json
```

**Request Body**

```json
{
  "pollId": "1",
  "option": "Option A"
}
```

**Success Response (200 OK)**

```json
{
  "status": "Success",
  "message": "Vote submitted successfully."
}
```

**Error Response (400/401)**

```json
{
  "status": "Error",
  "message": "Invalid request or unauthorized user."
}
```

---

### 2. Get Results API

**Endpoint**

```
GET /results?pollId=1
```

**Description**

Returns the latest vote counts for the selected poll.

**Request Headers**

```
Authorization: Bearer <JWT Token>
```

**Success Response (200 OK)**

```json
{
  "pollId": "1",
  "results": {
    "Option A": 45,
    "Option B": 27,
    "Option C": 18
  }
}
```

## Security

### Authentication

- Amazon Cognito is used for secure user registration and login.
- JWT access tokens are generated after successful authentication and sent with API requests.
- Amazon API Gateway validates authenticated requests before invoking AWS Lambda functions.

### Data Protection

- Amazon DynamoDB securely stores poll data and user votes.
- IAM roles follow the principle of least privilege, allowing only required access between AWS services.
- HTTPS is used for secure communication between the frontend and AWS services.
- CORS is configured to allow requests only from authorized frontend origins.

## Learning Outcomes

- A fully functional cloud-based polling system where authenticated users can securely cast votes.
- Near real-time vote count updates without requiring manual intervention.
- A scalable, event-driven architecture that eliminates the need for managing backend servers.
- Practical implementation of AWS services such as EC2, Cognito, API Gateway, Lambda, DynamoDB, and DynamoDB Streams in a single application.
- A secure, reliable, and cost-effective solution that demonstrates modern cloud application development principles.
- Gained hands-on experience integrating Amazon Cognito, API Gateway, AWS Lambda, DynamoDB, DynamoDB Streams, and EC2 into a complete cloud application.
- Learned to design a serverless, event-driven architecture for scalable and efficient application development.
- Improved understanding of REST APIs, JWT authentication, NoSQL database design, and AWS service integration.

## Future Improvements

- Support for multiple polls
- Admin dashboard for poll management
- Poll expiration
- Charts and analytics for results
- Amazon CloudFront for content delivery
- Route 53 for custom domain routing
- HTTPS via AWS Certificate Manager (ACM)
- CI/CD pipeline using GitHub Actions
- Real-time result updates using WebSockets
- Frontend deployment via Amazon S3 and CloudFront
- Automated infrastructure deployment using AWS CloudFormation

## Live Demo

<video src="deployment/project-demo.mp4" width="100%" controls></video>

## Author

**Harsha Nethra**
[LinkedIn](https://www.linkedin.com/in/harshanethra/)