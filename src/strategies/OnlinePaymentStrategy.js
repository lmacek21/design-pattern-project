import { PaymentStrategy } from './PaymentStrategy.js';

export class OnlinePaymentStrategy extends PaymentStrategy {
  constructor(gateway = 'Stripe') {
    super('Online');
    this.gateway = gateway;
  }

  processPayment(amount) {
    const ref = 'ONL-' + Math.random().toString(36).slice(2, 10).toUpperCase();
    console.log(`  [Strategy:Online/${this.gateway}] Charged $${amount} — ref ${ref}.`);
    return { success: true, reference: ref };
  }
}
