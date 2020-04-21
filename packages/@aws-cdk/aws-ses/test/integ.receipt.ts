import * as cdk from '@aws-cdk/core';
import * as ses from '../lib';

const app = new cdk.App();

const stack = new cdk.Stack(app, 'aws-cdk-ses-receipt');

const ruleSet = new ses.ReceiptRuleSet(stack, 'RuleSet', {
  dropSpam: true,
});

ruleSet.addRule('FirstRule', {
  receiptRuleName: 'FirstRule',
  recipients: ['***REDACTED-EMAIL***'],
  scanEnabled: true,
  tlsPolicy: ses.TlsPolicy.REQUIRE,
});

ruleSet.addRule('SecondRule');

new ses.WhiteListReceiptFilter(stack, 'WhiteList', {
  ips: [
    '***REDACTED-IP***/16',
  ],
});
