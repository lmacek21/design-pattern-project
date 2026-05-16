export class Turnstile {
  #observers = [];

  constructor(location) {
    this.id       = crypto.randomUUID();
    this.location = location;
  }

  subscribe(observer)   { this.#observers.push(observer); }
  unsubscribe(observer) { this.#observers = this.#observers.filter(o => o !== observer); }

  #notify(event, ticket) {
    this.#observers.forEach(o => o.onEvent(event, ticket, this));
  }

  validate(ticket) {
    if (ticket.isValid) {
      ticket.use();
      console.log(`  [Turnstile:${this.location}] ✓ Ticket ${ticket.id.slice(0, 8)} validated — ${ticket.visitor.name} (${ticket.tariff}).`);
      this.#notify('validated', ticket);
      return true;
    }
    console.log(`  [Turnstile:${this.location}] ✗ Ticket ${ticket.id.slice(0, 8)} REJECTED — status: '${ticket.status}' (${ticket.visitor.name}).`);
    this.#notify('rejected', ticket);
    return false;
  }
}
