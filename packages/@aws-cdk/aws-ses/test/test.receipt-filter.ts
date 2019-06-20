import { expect } from '@aws-cdk/assert';
import { PhysicalName, Stack } from '@aws-cdk/cdk';
import { Test } from 'nodeunit';
import { ReceiptFilter, ReceiptFilterPolicy, WhiteListReceiptFilter } from '../lib';

// tslint:disable:object-literal-key-quotes

export = {
  'can create a receipt filter'(test: Test) {
    // GIVEN
    const stack = new Stack();

    // WHEN
    new ReceiptFilter(stack, 'Filter', {
      ip: '***REDACTED-IP***/16',
      receiptFilterName: PhysicalName.of('MyFilter'),
      policy: ReceiptFilterPolicy.BLOCK
    });

    // THEN
    expect(stack).toMatch({
      "Resources": {
        "FilterC907D6DA": {
          "Type": "AWS::SES::ReceiptFilter",
          "Properties": {
            "Filter": {
              "IpFilter": {
                "Cidr": "***REDACTED-IP***/16",
                "Policy": "Block"
              },
              "Name": "MyFilter"
            }
          }
        }
      }
    });

    test.done();
  },

  'can create a white list filter'(test: Test) {
    // GIVEN
    const stack = new Stack();

    // WHEN
    new WhiteListReceiptFilter(stack, 'WhiteList', {
      ips: [
        '***REDACTED-IP***/16',
        '***REDACTED-IP***'
      ]
    });

    // THEN
    expect(stack).toMatch({
      "Resources": {
        "WhiteListBlockAllAE2CDDFF": {
          "Type": "AWS::SES::ReceiptFilter",
          "Properties": {
            "Filter": {
              "IpFilter": {
                "Cidr": "0.0.0.0/0",
                "Policy": "Block"
              }
            }
          }
        },
        "WhiteListAllow1000016F396A7F2": {
          "Type": "AWS::SES::ReceiptFilter",
          "Properties": {
            "Filter": {
              "IpFilter": {
                "Cidr": "***REDACTED-IP***/16",
                "Policy": "Allow"
              }
            }
          }
        },
        "WhiteListAllow1234A4DDAD4E": {
          "Type": "AWS::SES::ReceiptFilter",
          "Properties": {
            "Filter": {
              "IpFilter": {
                "Cidr": "***REDACTED-IP***",
                "Policy": "Allow"
              }
            }
          }
        }
      }
    });

    test.done();
  }
};
