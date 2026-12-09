import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
// Import the Lambda module
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';

export class S2026Q4DCdkJanSanchezStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // Define the Lambda function resource
    const myFunction = new lambda.Function(this, "HelloWorldFunction", {
      runtime: lambda.Runtime.NODEJS_24_X,
      handler: "index.handler",
      code: lambda.Code.fromInline(`
        const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
        const s3 = new S3Client({});

        exports.handler = async function(event) {
          try {
            await s3.send(new PutObjectCommand({
              Bucket: process.env.BUCKET_NAME,
              Key: 'hola-mundo.txt',
              Body: 'hola mundo',
              ContentType: 'text/plain; charset=utf-8',
            }));

            return {
              statusCode: 200,
              body: JSON.stringify({
                message: 'Hello World!',
                savedTo: 'hola-mundo.txt',
              }),
            };
          } catch (error) {
            console.error('Error saving hola-mundo.txt to S3:', error);
            return {
              statusCode: 500,
              body: JSON.stringify({ message: 'Could not save the file to S3' }),
            };
          }
        };
      `),
    });

    const myFunctionUrl = myFunction.addFunctionUrl({
      authType: lambda.FunctionUrlAuthType.NONE,
    });

    new cdk.CfnOutput(this, "myFunctionURLOutput", {
      value: myFunctionUrl.url,
    })

    // Create a private bucket and upload a text object during deployment.
    const helloBucket = new s3.Bucket(this, 'HelloWorldBucket');

    new s3deploy.BucketDeployment(this, 'UploadHelloWorldFile', {
      sources: [
        s3deploy.Source.data('hola-mundo.txt', 'hola mundo'),
      ],
      destinationBucket: helloBucket,
    });

    // Give the application Lambda permission to write only this object.
    myFunction.addEnvironment('BUCKET_NAME', helloBucket.bucketName);
    helloBucket.grantPut(myFunction, 'hola-mundo.txt');

    new cdk.CfnOutput(this, 'HelloWorldBucketName', {
      value: helloBucket.bucketName,
      description: 'Name of the S3 bucket containing hola-mundo.txt',
    });
  }
}
