import { PaymentStrategy } from './PaymentStrategy.js';

export class CardPaymentStrategy extends PaymentStrategy {
  constructor(cardLastFour) {
    super('Card');
    this.cardLastFour = cardLastFour;
  }

  processPayment(amount) {
    console.log(`  [Strategy:Card] Authorizing $${amount} on card ****${this.cardLastFour}…`);
    const authCode = Math.random().toString(36).slice(2, 8).toUpperCase();
    console.log(`  [Strategy:Card] Approved — auth ${authCode}.`);
    return { success: true, authCode };
  }
}
