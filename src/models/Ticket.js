export class Ticket {
  constructor(visitor, tariff, price, channel) {
    this.id       = crypto.randomUUID();
    this.visitor  = visitor;
    this.tariff   = tariff;    // 'adult' | 'child' | 'student' | 'senior'
    this.price    = price;
    this.channel  = channel;   // 'onsite' | 'online'
    this.issuedAt = new Date();
    this.status   = 'issued';  // 'issued' | 'used' | 'refunded'
  }

  use()    { this.status = 'used';     }
  refund() { this.status = 'refunded'; }

  get isValid() { return this.status === 'issued'; }
}
