import { Test } from 'nodeunit';
import {
  CidrBlock,
  InvalidCidrRangeError,
  InvalidSubnetCountError,
  NetworkBuilder,
  NetworkUtils
} from '../lib/network-util';

export = {

    CIDR: {

        "should error when calculating subnets for CIDR range that is too big (***REDACTED-IP***/8)"(test: Test) {
            test.throws(() => {
                NetworkUtils.splitCIDR('***REDACTED-IP***/8', 2);
            }, InvalidCidrRangeError);
            test.done();
        },

        "should error when calculating subnets for CIDR range that is too small (***REDACTED-IP***/32)"(test: Test) {
            test.throws(() => {
                NetworkUtils.splitCIDR('***REDACTED-IP***/32', 2);
            }, InvalidCidrRangeError);
            test.done();
        },

        "should error when trying to split a CIDR range into an unfeasible number of subnets (25 subnets from a /16)"(test: Test) {
            test.throws(() => {
                NetworkUtils.splitCIDR('***REDACTED-IP***/16', 25);
            }, InvalidSubnetCountError);
            test.done();
        },

        "should successfully split a CIDR range into a valid number of subnets (6 subnets from a /16)"(test: Test) {
            test.deepEqual(NetworkUtils.splitCIDR('***REDACTED-IP***/16', 6), [
                '***REDACTED-IP***/19', '***REDACTED-IP***/19',
                '***REDACTED-IP***/19', '***REDACTED-IP***/19',
                '***REDACTED-IP***/19', '***REDACTED-IP***/19'
            ]);
            test.done();
        }
    },
  IP: {
        "should convert a valid IP Address to an integer"(test: Test) {
          test.strictEqual(NetworkUtils.ipToNum('***REDACTED-IP***'), 2923605416);
          test.done();
        },
        "should throw on invalid IP Address"(test: Test) {
          test.throws(() => {
            NetworkUtils.ipToNum('***REDACTED-IP***');
          }, Error, 'is not valid');
          test.done();
        },
        "should convert a valid IP integer to a staring"(test: Test) {
          test.strictEqual(NetworkUtils.numToIp(2923605416), '***REDACTED-IP***');
          test.done();
        },
        "should throw an error for invalid IP"(test: Test) {
          test.throws(() => {
            NetworkUtils.numToIp(2923605416 * 5);
          }, /is not a valid/);
          test.throws(() => {
            NetworkUtils.numToIp(-1);
          }, /is not a valid/);
          test.done();
        },
        "validIp returns true if octect is in 0-255"(test: Test) {
            const invalidIps = ['***REDACTED-IP***', '0.0.0.0', '***REDACTED-IP***', '***REDACTED-IP***', '***REDACTED-IP***'];
            for (const ip of invalidIps) {
                test.strictEqual(true, NetworkUtils.validIp(ip));
            }
            test.done();
        },
        "validIp returns false if octect is not in 0-255"(test: Test) {
            const invalidIps = ['***REDACTED-IP***.689', '-***REDACTED-IP***', '', ' ', '***REDACTED-IP***'];
            for (const ip of invalidIps) {
                test.strictEqual(false, NetworkUtils.validIp(ip));
            }
            test.done();
        },
    },
  CidrBlock: {
        "should return the next valid subnet from offset IP"(test: Test) {
          const num = NetworkUtils.ipToNum('***REDACTED-IP***');
          const newBlock = new CidrBlock(num, 24);
          test.strictEqual(newBlock.cidr, '***REDACTED-IP***/24');
          test.done();
        },
        "nextBlock() returns the next higher CIDR space"(test: Test) {
          const testValues = [
              ['***REDACTED-IP***/24', '***REDACTED-IP***/24'],
              ['***REDACTED-IP***/28', '***REDACTED-IP***/28'],
          ];
          for (const value of testValues) {
              const block = new CidrBlock(value[0]);
              test.strictEqual(block.nextBlock().cidr, value[1]);
          }
          test.done();
        },
        "maxIp() should return the last usable IP from the CidrBlock"(test: Test) {
          const testValues = [
              ['***REDACTED-IP***/28', '***REDACTED-IP***'],
              ['***REDACTED-IP***/28', '***REDACTED-IP***'],
              ['***REDACTED-IP***/28', '***REDACTED-IP***'],
          ];
          for (const value of testValues) {
            const block = new CidrBlock(value[0]);
            test.strictEqual(block.maxIp(), value[1]);
          }
          test.done();
        },
        "minIp() should return the first usable IP from the CidrBlock"(test: Test) {
          const testValues = [
            ['***REDACTED-IP***/18', '***REDACTED-IP***'],
            ['***REDACTED-IP***/24', '***REDACTED-IP***']
          ];
          for (const answer of testValues) {
            const block = new CidrBlock(answer[0]);
            test.strictEqual(block.minIp(), answer[1]);
          }
          test.done();
        },
        "containsCidr returns true if fully contained"(test: Test) {
          const block = new CidrBlock('***REDACTED-IP***/24');
          const contained = new CidrBlock('***REDACTED-IP***/26');
          test.strictEqual(block.containsCidr(contained), true);
          test.done();
        },
        "containsCidr returns false if not fully contained"(test: Test) {
          const block = new CidrBlock('***REDACTED-IP***/26');
          const notContained = new CidrBlock('***REDACTED-IP***/25');
          test.strictEqual(block.containsCidr(notContained), false);
          test.done();
        },
        "calculateNetmask returns the ip string mask"(test: Test) {
          const netmask = CidrBlock.calculateNetmask(27);
          test.strictEqual(netmask, '***REDACTED-IP***');
          test.done();
        },

    },
  NetworkBuilder: {
        "allows you to carve subnets our of CIDR network"(test: Test) {
          const answers = [
            [
                '***REDACTED-IP***/28',
                '***REDACTED-IP***/28',
                '***REDACTED-IP***/28',
                '***REDACTED-IP***/25',
                '***REDACTED-IP***/25',
                '***REDACTED-IP***/22',
            ],
            [
                '***REDACTED-IP***/24',
                '***REDACTED-IP***/24',
                '***REDACTED-IP***/24',
                '***REDACTED-IP***/25',
                '***REDACTED-IP***/25',
                '***REDACTED-IP***/25',
                '***REDACTED-IP***/28',
                '***REDACTED-IP***/28',
                '***REDACTED-IP***/28',
            ]
          ];
          const wasteful = new NetworkBuilder('***REDACTED-IP***/18');
          const efficient = new NetworkBuilder('***REDACTED-IP***/18');
          wasteful.addSubnets(28, 3);
          wasteful.addSubnets(25, 2);
          wasteful.addSubnets(22, 1);
          efficient.addSubnets(24, 3);
          efficient.addSubnets(25, 3);
          efficient.addSubnets(28, 3);
          const expected = [
            wasteful.cidrStrings.sort(),
            efficient.cidrStrings.sort()
          ];
          for (let i = 0; i < answers.length; i++) {
            test.deepEqual(answers[i].sort(), expected[i]);
          }
          test.done();
        },
        "throws on subnets < 16 or > 28"(test: Test) {
          const builder = new NetworkBuilder('***REDACTED-IP***/18');
          test.throws(() => {
            builder.addSubnet(15);
          }, InvalidCidrRangeError);
          test.throws(() => {
            builder.addSubnet(29);
          }, InvalidCidrRangeError);
          test.done();
        },
        "throws if you add a subnet outside of the cidr"(test: Test) {
          const builder = new NetworkBuilder('***REDACTED-IP***/18');
          const builder2 = new NetworkBuilder('***REDACTED-IP***/21');
          builder.addSubnets(19, 1);
          builder2.addSubnets(24, 8);
          test.throws(() => {
            builder.addSubnet(19);
            builder.addSubnet(28);
          }, /exceeds remaining space/);
          test.throws(() => {
            builder2.addSubnet(28);
          }, /exceeds remaining space/);
          test.done();
        },
        "maskForRemainingSubnets calcs mask for even split of remaining"(test: Test) {
            const builder = new NetworkBuilder('***REDACTED-IP***/24');
            builder.addSubnet(25);
            test.strictEqual(27, builder.maskForRemainingSubnets(3));
            const builder2 = new NetworkBuilder('***REDACTED-IP***/20');
            builder2.addSubnets(22, 2);
            test.strictEqual(22, builder2.maskForRemainingSubnets(2));
            const builder3 = new NetworkBuilder('***REDACTED-IP***/16');
            test.strictEqual(17, builder3.maskForRemainingSubnets(2));
            const builder4 = new NetworkBuilder('***REDACTED-IP***/16');
            test.strictEqual(18, builder4.maskForRemainingSubnets(4));
            const builder5 = new NetworkBuilder('***REDACTED-IP***/16');
            builder5.addSubnets(26, 3);
            builder5.addSubnets(27, 3);
            test.strictEqual(18, builder5.maskForRemainingSubnets(3)); test.done();
        }
    }
};
