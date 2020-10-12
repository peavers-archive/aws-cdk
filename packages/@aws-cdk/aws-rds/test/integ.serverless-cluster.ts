import * as ec2 from '@aws-cdk/aws-ec2';
import * as cdk from '@aws-cdk/core';
import { DatabaseClusterEngine, ServerlessCluster } from '../lib';

const app = new cdk.App();
const stack = new cdk.Stack(app, 'aws-cdk-rds-integ');

const vpc = new ec2.Vpc(stack, 'VPC', {
  maxAzs: 2,
});

const cluster = new ServerlessCluster(stack, 'Serverless Database', {
  engine: DatabaseClusterEngine.AURORA_MYSQL,
  credentials: {
    username: 'admin',
    password: cdk.SecretValue.plainText('***REDACTED***'),
  },
  vpc,
  vpcSubnets: { subnetType: ec2.SubnetType.PUBLIC },
});

cluster.connections.allowDefaultPortFromAnyIpv4('Open to the world');

app.synth();
