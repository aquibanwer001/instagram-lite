const { DynamoDBClient, ScanCommand } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient } = require('@aws-sdk/lib-dynamodb');
const { S3Client, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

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
    const queryParams = event.queryStringParameters || {};
    const limit = parseInt(queryParams.limit) || 20;
    
    const scanCommand = new ScanCommand({
      TableName: PHOTOS_TABLE,
      Limit: limit
    });
    
    const result = await docClient.send(scanCommand);
    
    const photosWithUrls = await Promise.all(
      (result.Items || []).map(async (item) => {
        const command = new GetObjectCommand({
          Bucket: BUCKET_NAME,
          Key: item.s3Key.S
        });
        
        const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });
        
        return {
          photoId: item.photoId.S,
          userId: item.userId.S,
          username: item.username?.S || 'User',
          imageUrl: signedUrl,
          caption: item.caption?.S || '',
          likes: parseInt(item.likes?.N || '0'),
          createdAt: parseInt(item.createdAt.N)
        };
      })
    );
    
    photosWithUrls.sort((a, b) => b.createdAt - a.createdAt);
    
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        photos: photosWithUrls,
        count: photosWithUrls.length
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