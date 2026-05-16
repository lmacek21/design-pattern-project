import { SellTicketCommand }  from '../commands/SellTicketCommand.js';
import { RefundTicketCommand } from '../commands/RefundTicketCommand.js';
import { SponsorshipCommand }  from '../commands/SponsorshipCommand.js';

export class ZooCashDeskFacade {
  #register;
  #turnstile;
  #onsiteProcessing;
  #onlineProcessing;

  constructor(cashRegister, turnstile, onsiteProcessing, onlineProcessing) {
    this.#register         = cashRegister;
    this.#turnstile        = turnstile;
    this.#onsiteProcessing = onsiteProcessing;
    this.#onlineProcessing = onlineProcessing;
    console.log(`  [Facade] ZooCashDeskFacade ready.`);
  }

  // ── Ticket sales ──────────────────────────────────────────────────────────
  buyTicketOnsite(visitor, tariff, tariffConfig, paymentStrategy) {
    const ticket = this.#onsiteProcessing.process(visitor, tariff, tariffConfig, paymentStrategy);
    if (!ticket) return null;
    return this.#register.execute(new SellTicketCommand(ticket, this.#register));
  }

  buyTicketOnline(visitor, tariff, tariffConfig, paymentStrategy) {
    const ticket = this.#onlineProcessing.process(visitor, tariff, tariffConfig, paymentStrategy);
    if (!ticket) return null;
    return this.#register.execute(new SellTicketCommand(ticket, this.#register));
  }

  // ── Refund & undo ────────────────────────────────────────────────────────
  refundTicket(ticket) {
    return this.#register.execute(new RefundTicketCommand(ticket));
  }

  undoLastTransaction() { this.#register.undoLast(); }

  // ── Turnstile ─────────────────────────────────────────────────────────────
  validateEntry(ticket) { return this.#turnstile.validate(ticket); }

  // ── Sponsorships ──────────────────────────────────────────────────────────
  sponsorAnimal(sponsor, animal, amount) {
    return this.#register.execute(new SponsorshipCommand(sponsor, amount, animal));
  }

  sponsorPavilion(sponsor, pavilion, amount) {
    return this.#register.execute(new SponsorshipCommand(sponsor, amount, pavilion));
  }

  sponsorZoo(sponsor, amount) {
    return this.#register.execute(new SponsorshipCommand(sponsor, amount, 'zoo general fund'));
  }

  // ── Reporting ─────────────────────────────────────────────────────────────
  getAuditLog()  { return this.#register.getAuditLog(); }
  totalRevenue() { return this.#register.totalRevenue(); }
  getTickets()   { return this.#register.getTickets(); }
}
