const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand } = require('@aws-sdk/lib-dynamodb');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { v4: uuidv4 } = require('uuid');

const dynamoClient = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(dynamoClient);
const s3Client = new S3Client({});

const BUCKET_NAME = process.env.BUCKET_NAME || 'instagram-lite-photos-aquib';
const PHOTOS_TABLE = process.env.PHOTOS_TABLE || 'InstagramLite-Photos';

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Content-Type': 'application/json'
};

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const body = JSON.parse(event.body);
    const { fileName, fileType, caption, username } = body;
    
    const userId = event.requestContext?.authorizer?.claims?.sub || 'demo-user-' + Date.now();
    const userEmail = event.requestContext?.authorizer?.claims?.email || 'unknown';
    const displayUsername = username || userEmail.split('@')[0];
    
    const photoId = uuidv4();
    const s3Key = `photos/${userId}/${photoId}-${fileName}`;
    
    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: s3Key,
      ContentType: fileType,
    });
    
    const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 300 });
    
    const timestamp = Date.now();
    await docClient.send(new PutCommand({
      TableName: PHOTOS_TABLE,
      Item: {
        photoId,
        userId,
        username: displayUsername,
        s3Key,
        caption: caption || '',
        createdAt: timestamp,
        likes: 0,
        comments: []
      }
    }));
    
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        uploadUrl,
        photoId,
        message: 'Photo metadata created successfully'
      })
    };
    
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};