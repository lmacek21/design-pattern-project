import { Ticket } from '../models/Ticket.js';

export class TicketProcessing {
  constructor(name, channel) {
    if (new.target === TicketProcessing) throw new Error('TicketProcessing is abstract');
    this.name    = name;
    this.channel = channel;
  }

  // ── Template method — fixed skeleton ──────────────────────────────────────
  process(visitor, tariff, tariffConfig, paymentStrategy) {
    console.log(`  [${this.name}] Processing ${tariff} ticket for ${visitor.name}…`);

    if (!this._verifyEligibility(visitor)) {
      console.log(`  [${this.name}] Aborted — eligibility check failed.`);
      return null;
    }

    const price  = this._calculatePrice(tariffConfig);
    const result = paymentStrategy.processPayment(price);

    if (!result.success) {
      console.log(`  [${this.name}] Aborted — payment failed.`);
      return null;
    }

    const ticket = this._issueTicket(visitor, tariff, price);
    this._deliverTicket(ticket, visitor, result);
    this._logTransaction(ticket);
    return ticket;
  }

  // ── Abstract steps (subclasses must override) ─────────────────────────────
  _verifyEligibility(_visitor) { throw new Error('_verifyEligibility() is abstract'); }
  _deliverTicket(_ticket, _visitor, _paymentResult) { throw new Error('_deliverTicket() is abstract'); }

  // ── Invariant steps (sealed — subclasses must not override) ───────────────
  _calculatePrice(tariffConfig) {
    return tariffConfig.price;
  }

  _issueTicket(visitor, tariff, price) {
    return new Ticket(visitor, tariff, price, this.channel);
  }

  _logTransaction(ticket) {
    console.log(`  [${this.name}] Transaction logged — ticket ${ticket.id.slice(0, 8)}, $${ticket.price}, channel: ${ticket.channel}.`);
  }
}
