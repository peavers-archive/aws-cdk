import { expect, haveResource } from '@aws-cdk/assert';
import { Duration, Stack, Token } from '@aws-cdk/core';
import { nodeunitShim, Test } from 'nodeunit-shim';
import { PublicSubnet, Vpc, VpnConnection } from '../lib';

nodeunitShim({
  'can add a vpn connection to a vpc with a vpn gateway'(test: Test) {
    // GIVEN
    const stack = new Stack();

    // WHEN
    new Vpc(stack, 'VpcNetwork', {
      vpnConnections: {
        VpnConnection: {
          asn: 65001,
          ip: '***REDACTED-IP***',
        },
      },
    });

    // THEN
    expect(stack).to(haveResource('AWS::EC2::CustomerGateway', {
      BgpAsn: 65001,
      IpAddress: '***REDACTED-IP***',
      Type: 'ipsec.1',
    }));

    expect(stack).to(haveResource('AWS::EC2::VPNConnection', {
      CustomerGatewayId: {
        Ref: 'VpcNetworkVpnConnectionCustomerGateway8B56D9AF',
      },
      Type: 'ipsec.1',
      VpnGatewayId: {
        Ref: 'VpcNetworkVpnGateway501295FA',
      },
      StaticRoutesOnly: false,
    }));

    test.done();
  },

  'with static routing'(test: Test) {
    // GIVEN
    const stack = new Stack();

    // WHEN
    new Vpc(stack, 'VpcNetwork', {
      vpnConnections: {
        static: {
          ip: '***REDACTED-IP***',
          staticRoutes: [
            '***REDACTED-IP***/24',
            '***REDACTED-IP***/24',
          ],
        },
      },
    });

    // THEN
    expect(stack).to(haveResource('AWS::EC2::VPNConnection', {
      CustomerGatewayId: {
        Ref: 'VpcNetworkstaticCustomerGatewayAF2651CC',
      },
      Type: 'ipsec.1',
      VpnGatewayId: {
        Ref: 'VpcNetworkVpnGateway501295FA',
      },
      StaticRoutesOnly: true,
    }));

    expect(stack).to(haveResource('AWS::EC2::VPNConnectionRoute', {
      DestinationCidrBlock: '***REDACTED-IP***/24',
      VpnConnectionId: {
        Ref: 'VpcNetworkstaticE33EA98C',
      },
    }));

    expect(stack).to(haveResource('AWS::EC2::VPNConnectionRoute', {
      DestinationCidrBlock: '***REDACTED-IP***/24',
      VpnConnectionId: {
        Ref: 'VpcNetworkstaticE33EA98C',
      },
    }));

    test.done();
  },

  'with tunnel options'(test: Test) {
    // GIVEN
    const stack = new Stack();

    new Vpc(stack, 'VpcNetwork', {
      vpnConnections: {
        VpnConnection: {
          ip: '***REDACTED-IP***',
          tunnelOptions: [
            {
              preSharedKey: 'secretkey1234',
              tunnelInsideCidr: '***REDACTED-IP***/30',
            },
          ],
        },
      },
    });

    expect(stack).to(haveResource('AWS::EC2::VPNConnection', {
      CustomerGatewayId: {
        Ref: 'VpcNetworkVpnConnectionCustomerGateway8B56D9AF',
      },
      Type: 'ipsec.1',
      VpnGatewayId: {
        Ref: 'VpcNetworkVpnGateway501295FA',
      },
      StaticRoutesOnly: false,
      VpnTunnelOptionsSpecifications: [
        {
          PreSharedKey: 'secretkey1234',
          TunnelInsideCidr: '***REDACTED-IP***/30',
        },
      ],
    }));

    test.done();
  },

  'fails when ip is invalid'(test: Test) {
    // GIVEN
    const stack = new Stack();

    test.throws(() => new Vpc(stack, 'VpcNetwork', {
      vpnConnections: {
        VpnConnection: {
          ip: '***REDACTED-IP***',
        },
      },
    }), /`ip`.+IPv4/);

    test.done();
  },

  'fails when specifying more than two tunnel options'(test: Test) {
    // GIVEN
    const stack = new Stack();

    test.throws(() => new Vpc(stack, 'VpcNetwork', {
      vpnConnections: {
        VpnConnection: {
          ip: '***REDACTED-IP***',
          tunnelOptions: [
            {
              preSharedKey: 'secretkey1234',
            },
            {
              preSharedKey: 'secretkey1234',
            },
            {
              preSharedKey: 'secretkey1234',
            },
          ],
        },
      },
    }), /two.+`tunnelOptions`/);

    test.done();
  },

  'fails with duplicate tunnel inside cidr'(test: Test) {
    // GIVEN
    const stack = new Stack();

    test.throws(() => new Vpc(stack, 'VpcNetwork', {
      vpnConnections: {
        VpnConnection: {
          ip: '***REDACTED-IP***',
          tunnelOptions: [
            {
              tunnelInsideCidr: '***REDACTED-IP***/30',
            },
            {
              tunnelInsideCidr: '***REDACTED-IP***/30',
            },
          ],
        },
      },
    }), /`tunnelInsideCidr`.+both tunnels/);

    test.done();
  },

  'fails when specifying an invalid pre-shared key'(test: Test) {
    // GIVEN
    const stack = new Stack();

    test.throws(() => new Vpc(stack, 'VpcNetwork', {
      vpnConnections: {
        VpnConnection: {
          ip: '***REDACTED-IP***',
          tunnelOptions: [
            {
              preSharedKey: '0invalid',
            },
          ],
        },
      },
    }), /`preSharedKey`/);

    test.done();
  },

  'fails when specifying a reserved tunnel inside cidr'(test: Test) {
    // GIVEN
    const stack = new Stack();

    test.throws(() => new Vpc(stack, 'VpcNetwork', {
      vpnConnections: {
        VpnConnection: {
          ip: '***REDACTED-IP***',
          tunnelOptions: [
            {
              tunnelInsideCidr: '***REDACTED-IP***/30',
            },
          ],
        },
      },
    }), /`tunnelInsideCidr`.+reserved/);

    test.done();
  },

  'fails when specifying an invalid tunnel inside cidr'(test: Test) {
    // GIVEN
    const stack = new Stack();

    test.throws(() => new Vpc(stack, 'VpcNetwork', {
      vpnConnections: {
        VpnConnection: {
          ip: '***REDACTED-IP***',
          tunnelOptions: [
            {
              tunnelInsideCidr: '***REDACTED-IP***/30',
            },
          ],
        },
      },
    }), /`tunnelInsideCidr`.+size/);

    test.done();
  },

  'can use metricTunnelState on a vpn connection'(test: Test) {
    // GIVEN
    const stack = new Stack();

    const vpc = new Vpc(stack, 'VpcNetwork', {
      vpnGateway: true,
    });

    const vpn = vpc.addVpnConnection('Vpn', {
      ip: '***REDACTED-IP***',
    });

    // THEN
    test.deepEqual(stack.resolve(vpn.metricTunnelState()), {
      dimensions: { VpnId: { Ref: 'VpcNetworkVpnA476C58D' } },
      namespace: 'AWS/VPN',
      metricName: 'TunnelState',
      period: Duration.minutes(5),
      statistic: 'Average',
    });

    test.done();
  },

  'can use metricAllTunnelDataOut'(test: Test) {
    // GIVEN
    const stack = new Stack();

    // THEN
    test.deepEqual(stack.resolve(VpnConnection.metricAllTunnelDataOut()), {
      namespace: 'AWS/VPN',
      metricName: 'TunnelDataOut',
      period: Duration.minutes(5),
      statistic: 'Sum',
    });

    test.done();
  },

  'fails when enabling vpnGateway without having subnets'(test: Test) {
    // GIVEN
    const stack = new Stack();

    test.throws(() => new Vpc(stack, 'VpcNetwork', {
      vpnGateway: true,
      subnetConfiguration: [],
    }), /VPN gateway/);

    test.done();
  },

  'can add a vpn connection later to a vpc that initially had no subnets'(test: Test) {
    // GIVEN
    const stack = new Stack();

    // WHEN
    const vpc = new Vpc(stack, 'VpcNetwork', {
      subnetConfiguration: [],
    });
    const subnet = new PublicSubnet(stack, 'Subnet', {
      vpcId: vpc.vpcId,
      availabilityZone: 'eu-central-1a',
      cidrBlock: '***REDACTED-IP***/28',
    });
    vpc.publicSubnets.push(subnet);
    vpc.addVpnConnection('VPNConnection', {
      ip: '***REDACTED-IP***',
    });

    // THEN
    expect(stack).to(haveResource('AWS::EC2::CustomerGateway', {
      Type: 'ipsec.1',
    }));
    test.done();
  },
  'can add a vpn connection with a Token as customer gateway ip'(test:Test) {
    // GIVEN
    const stack = new Stack();
    const token = Token.asAny('***REDACTED-IP***');

    // WHEN
    new Vpc(stack, 'VpcNetwork', {
      vpnConnections: {
        VpnConnection: {
          ip: token as any,
        },
      },
    });

    // THEN
    expect(stack).to(haveResource('AWS::EC2::CustomerGateway', {
      IpAddress: '***REDACTED-IP***',
    }));
    test.done();
  },
});
