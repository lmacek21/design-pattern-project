import { ZooObserver } from './ZooObserver.js';

export class AnalyticsObserver extends ZooObserver {
  #events = [];

  constructor() { super('Analytics'); }

  onEvent(event, ticket, turnstile) {
    this.#events.push({
      event,
      visitor:   ticket.visitor.name,
      tariff:    ticket.tariff,
      channel:   ticket.channel,
      turnstile: turnstile.location,
      at:        new Date(),
    });
  }

  getSummary() {
    return {
      total:     this.#events.length,
      validated: this.#events.filter(e => e.event === 'validated').length,
      rejected:  this.#events.filter(e => e.event === 'rejected').length,
      byChannel: this.#events.reduce((a, e) => {
        if (e.event === 'validated') a[e.channel] = (a[e.channel] || 0) + 1;
        return a;
      }, {}),
      byTariff:  this.#events.reduce((a, e) => {
        if (e.event === 'validated') a[e.tariff] = (a[e.tariff] || 0) + 1;
        return a;
      }, {}),
    };
  }

  getEvents() { return [...this.#events]; }
}
