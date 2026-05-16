import { ZooObserver } from './ZooObserver.js';

export class DailyReportObserver extends ZooObserver {
  #entries    = [];
  #rejections = [];

  constructor() { super('DailyReport'); }

  onEvent(event, ticket, turnstile) {
    const entry = { ticket, turnstile, at: new Date() };
    if (event === 'validated') this.#entries.push(entry);
    else                       this.#rejections.push(entry);
  }

  getReport() {
    return {
      entries:    this.#entries.length,
      rejections: this.#rejections.length,
      revenue:    +this.#entries.reduce((s, e) => s + e.ticket.price, 0).toFixed(2),
      byTariff:   this.#entries.reduce((a, e) => {
        a[e.ticket.tariff] = (a[e.ticket.tariff] || 0) + 1;
        return a;
      }, {}),
    };
  }
}
