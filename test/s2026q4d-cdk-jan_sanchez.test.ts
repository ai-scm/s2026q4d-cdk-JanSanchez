import * as cdk from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import * as S2026Q4DCdkJanSanchez from '../lib/s2026q4d-cdk-jan_sanchez-stack';

test('creates the Lambda function and URL', () => {
  const app = new cdk.App();
  const stack = new S2026Q4DCdkJanSanchez.S2026Q4DCdkJanSanchezStack(app, 'MyTestStack');
  const template = Template.fromStack(stack);

  template.hasResourceProperties('AWS::Lambda::Function', {
    Runtime: 'nodejs24.x',
    Handler: 'index.handler',
    Code: {
      S3Bucket: Match.anyValue(),
      S3Key: Match.anyValue(),
    },
  });
  template.hasResourceProperties('AWS::Lambda::Url', {
    AuthType: 'NONE',
  });
});

test('creates a private bucket and deploys the hola mundo text file', () => {
  const app = new cdk.App();
  const stack = new S2026Q4DCdkJanSanchez.S2026Q4DCdkJanSanchezStack(app, 'MyTestStack');
  const template = Template.fromStack(stack);

  template.resourceCountIs('AWS::S3::Bucket', 1);
  template.hasResourceProperties('AWS::Lambda::Function', {
    Environment: {
      Variables: {
        BUCKET_NAME: Match.anyValue(),
      },
    },
  });
  template.hasResourceProperties('AWS::IAM::Policy', {
    PolicyDocument: {
      Statement: Match.arrayWith([
        Match.objectLike({
          Action: Match.arrayWith(['s3:PutObject']),
          Effect: 'Allow',
          Resource: Match.anyValue(),
        }),
      ]),
    },
  });
  template.hasResourceProperties('Custom::CDKBucketDeployment', {
    DestinationBucketName: Match.anyValue(),
    SourceBucketNames: Match.anyValue(),
    SourceObjectKeys: Match.anyValue(),
    Prune: false,
  });
});
