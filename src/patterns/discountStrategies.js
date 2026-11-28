// src/patterns/discountStrategies.js — Strategy Pattern for Invoicing Discounts

class DiscountStrategy {
  calculateDiscount(_subtotal) {
    throw new Error('calculateDiscount must be implemented by concrete strategies');
  }

  calculateTotal(subtotal) {
    const discount = this.calculateDiscount(subtotal);
    return Math.max(0, subtotal - discount);
  }
}

class NoDiscountStrategy extends DiscountStrategy {
  calculateDiscount(_subtotal) {
    return 0.0;
  }
}

class SeniorCitizenDiscountStrategy extends DiscountStrategy {
  calculateDiscount(subtotal) {
    return Number((subtotal * 0.15).toFixed(2)); // 15% discount
  }
}

class FollowUpDiscountStrategy extends DiscountStrategy {
  calculateDiscount(subtotal) {
    return Number((subtotal * 0.20).toFixed(2)); // 20% discount
  }
}

function getDiscountStrategy(strategyType = 'NONE') {
  switch (strategyType.toUpperCase()) {
    case 'SENIOR':
    case 'SENIOR_CITIZEN':
      return new SeniorCitizenDiscountStrategy();
    case 'FOLLOW_UP':
      return new FollowUpDiscountStrategy();
    default:
      return new NoDiscountStrategy();
  }
}

module.exports = {
  DiscountStrategy,
  NoDiscountStrategy,
  SeniorCitizenDiscountStrategy,
  FollowUpDiscountStrategy,
  getDiscountStrategy,
};
