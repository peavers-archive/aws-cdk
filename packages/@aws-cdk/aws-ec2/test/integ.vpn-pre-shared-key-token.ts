import * as cdk from '@aws-cdk/core';
import * as ec2 from '../lib';

const app = new cdk.App();
const stack = new cdk.Stack(app, 'aws-cdk-ec2-vpn');

const vpc = new ec2.Vpc(stack, 'MyVpc', {
  cidr: '***REDACTED-IP***/16',
  vpnConnections: {
    Dynamic: { // Dynamic routing
      ip: '***REDACTED-IP***',
      tunnelOptions: [
        {
          preSharedKey: cdk.SecretValue.ssmSecure('ssm-pw', '1').toString(),
        },
      ],
    },
  },
});

vpc.addVpnConnection('Static', { // Static routing
  ip: '***REDACTED-IP***',
  staticRoutes: [
    '***REDACTED-IP***/24',
    '***REDACTED-IP***/24',
  ],
});

app.synth();
