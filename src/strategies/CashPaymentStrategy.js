import { PaymentStrategy } from './PaymentStrategy.js';

export class CashPaymentStrategy extends PaymentStrategy {
  constructor(amountTendered) {
    super('Cash');
    this.amountTendered = amountTendered;
  }

  processPayment(amount) {
    const change = +(this.amountTendered - amount).toFixed(2);
    if (change < 0) {
      console.log(`  [Strategy:Cash] Insufficient — tendered $${this.amountTendered}, required $${amount}.`);
      return { success: false };
    }
    console.log(`  [Strategy:Cash] Tendered $${this.amountTendered} → charged $${amount}, change $${change}.`);
    return { success: true, change };
  }
}
