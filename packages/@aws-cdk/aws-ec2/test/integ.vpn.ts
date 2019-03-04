import cdk = require('@aws-cdk/cdk');
import ec2 = require('../lib');

const app = new cdk.App();
const stack = new cdk.Stack(app, 'aws-cdk-ec2-vpn');

const vpc = new ec2.VpcNetwork(stack, 'MyVpc', {
  cidr: '***REDACTED-IP***/16',
  vpnConnections: {
    Dynamic: { // Dynamic routing
      ip: '***REDACTED-IP***',
      tunnelOptions: [
        {
          preSharedKey: 'secretkey1234'
        }
      ]
    }
  }
});

vpc.addVpnConnection('Static', { // Static routing
  ip: '***REDACTED-IP***',
  staticRoutes: [
    '***REDACTED-IP***/24',
    '***REDACTED-IP***/24'
  ]
});

app.run();
