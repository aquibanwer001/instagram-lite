\# Instagram Lite - Serverless Photo Sharing Application



A full-stack photo-sharing web application built with React and AWS serverless architecture.



\## Features

\- User authentication with email verification (AWS Cognito)

\- Photo upload and storage (AWS S3)

\- Real-time photo feed

\- Like functionality

\- Delete own photos

\- Responsive design with Tailwind CSS



\## Tech Stack



\*\*Frontend:\*\*

\- React.js

\- Tailwind CSS

\- AWS Amplify (Auth)

\- Lucide Icons



\*\*Backend:\*\*

\- AWS Lambda (Serverless functions)

\- AWS API Gateway (REST API)

\- AWS DynamoDB (NoSQL database)

\- AWS S3 (Object storage)

\- AWS Cognito (Authentication)

\- Node.js 18



\## Architecture

\- Serverless backend with AWS Lambda functions

\- RESTful API with API Gateway

\- NoSQL database design with DynamoDB

\- Direct browser-to-S3 uploads using presigned URLs

\- JWT-based authentication



\## Live Demo

\[Your Vercel URL]



\## Setup Instructions



\### Prerequisites

\- AWS Account

\- Node.js 18+

\- AWS CLI configured



\### Backend Setup

1\. Navigate to `backend/lambda-functions`

2\. Deploy Lambda functions (see deployment guide)

3\. Configure API Gateway

4\. Set up DynamoDB tables



\### Frontend Setup

1\. Navigate to `frontend`

2\. Install dependencies: `npm install`

3\. Update `src/App.js` with your AWS configuration

4\. Run locally: `npm start`

5\. Build: `npm run build`



\## Project Structure



instagram-lite-project/

├── backend/

│   └── lambda-functions/

│       ├── upload-photo/

│       ├── get-photos/

│       ├── like-photo/

│       └── delete-photo/

└── frontend/

├── src/

├── public/

└── package.json









\## AWS Resources

\- S3 Bucket: `instagram-lite-photos-aquib`

\- API Gateway: `dodpx6mtyl`

\- Region: `ap-south-1` (Mumbai)

\- User Pool: `ap-south-1\_6PpZV3urf`



\## Author

Md Aquib Anwer

