import { Test } from 'nodeunit';
import { InvalidCidrRangeError, InvalidSubnetCountError, NetworkUtils } from '../lib/network-util';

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

    }

};