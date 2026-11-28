// src/patterns/paymentAdapter.js — Adapter Pattern wrapping external third-party payment SDK

/**
 * Simulates a third-party vendor SDK with incompatible method signatures and payload shapes
 */
class FakePayGatewaySDK {
  async makeTransaction({ total, currency, orderId }) {
    // In production, this performs HTTP call to external payment processor
    if (total <= 0) {
      return { status: 400, result: 'FAILURE', msg: 'Invalid transaction amount' };
    }
    return {
      status: 200,
      result: 'SUCCESS',
      authCode: `TXN-${orderId}-${Date.now().toString().slice(-6)}`,
      currency,
    };
  }
}

/**
 * Adapter implementing our internal PaymentProcessor interface
 */
class PaymentGatewayAdapter {
  constructor(sdk = new FakePayGatewaySDK()) {
    this.sdk = sdk;
  }

  async processPayment(amount, reference) {
    try {
      const res = await this.sdk.makeTransaction({
        total: amount,
        currency: 'USD',
        orderId: reference,
      });

      if (res.result === 'SUCCESS') {
        return {
          success: true,
          transactionRef: res.authCode,
          amount,
        };
      }
      return {
        success: false,
        error: res.msg || 'Transaction rejected by vendor',
      };
    } catch (err) {
      return {
        success: false,
        error: err.message,
      };
    }
  }
}

module.exports = {
  FakePayGatewaySDK,
  PaymentGatewayAdapter,
};
