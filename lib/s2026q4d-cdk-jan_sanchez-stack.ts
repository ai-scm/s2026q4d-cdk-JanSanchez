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
        exports.handler = async function(event) {
          return {
            statusCode: 200,
            body: JSON.stringify('Hello World!'),
          };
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

    new cdk.CfnOutput(this, 'HelloWorldBucketName', {
      value: helloBucket.bucketName,
      description: 'Name of the S3 bucket containing hola-mundo.txt',
    });
  }
}
