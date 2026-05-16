export class PaymentStrategy {
  constructor(name) {
    if (new.target === PaymentStrategy) throw new Error('PaymentStrategy is abstract');
    this.name = name;
  }

  processPayment(_amount) { throw new Error('processPayment() is abstract'); }
}
