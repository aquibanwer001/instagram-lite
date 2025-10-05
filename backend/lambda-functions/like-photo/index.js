const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand, DeleteCommand, UpdateCommand } = require('@aws-sdk/lib-dynamodb');

const dynamoClient = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(dynamoClient);

const PHOTOS_TABLE = process.env.PHOTOS_TABLE || 'InstagramLite-Photos';
const LIKES_TABLE = process.env.LIKES_TABLE || 'InstagramLite-Likes';

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
  'Access-Control-Allow-Methods': 'POST,OPTIONS',
  'Content-Type': 'application/json'
};

exports.handler = async (event) => {
  try {
    const body = JSON.parse(event.body);
    const { photoId, action } = body;
    
    // Get user ID from Cognito authorizer or use demo user
    const userId = event.requestContext?.authorizer?.claims?.sub || 'demo-user-' + Date.now();
    
    if (action === 'like') {
      // Add like
      await docClient.send(new PutCommand({
        TableName: LIKES_TABLE,
        Item: {
          photoId,
          userId,
          createdAt: Date.now()
        }
      }));
      
      // Increment like count on photo
      await docClient.send(new UpdateCommand({
        TableName: PHOTOS_TABLE,
        Key: { photoId },
        UpdateExpression: 'ADD likes :inc',
        ExpressionAttributeValues: {
          ':inc': 1
        }
      }));
      
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ message: 'Photo liked successfully' })
      };
      
    } else if (action === 'unlike') {
      // Remove like
      await docClient.send(new DeleteCommand({
        TableName: LIKES_TABLE,
        Key: { photoId, userId }
      }));
      
      // Decrement like count on photo
      await docClient.send(new UpdateCommand({
        TableName: PHOTOS_TABLE,
        Key: { photoId },
        UpdateExpression: 'ADD likes :dec',
        ExpressionAttributeValues: {
          ':dec': -1
        }
      }));
      
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ message: 'Photo unliked successfully' })
      };
    }
    
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: 'Invalid action' })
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