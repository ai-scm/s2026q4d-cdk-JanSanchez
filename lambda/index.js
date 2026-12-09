const { randomUUID } = require('node:crypto');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');

const s3 = new S3Client({});

exports.handler = async function (event) {
  const key = `hola-mundo-${randomUUID()}.txt`;

  try {
    await s3.send(new PutObjectCommand({
      Bucket: process.env.BUCKET_NAME,
      Key: key,
      Body: 'hola mundo',
      ContentType: 'text/plain; charset=utf-8',
    }));

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: 'Hello World!',
        savedTo: key,
      }),
    };
  } catch (error) {
    console.error(`Error saving ${key} to S3:`, error);
    return {
      statusCode: 500,
      body: JSON.stringify({ message: 'Could not save the file to S3' }),
    };
  }
};
