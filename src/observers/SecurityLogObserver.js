import { ZooObserver } from './ZooObserver.js';

export class SecurityLogObserver extends ZooObserver {
  #alerts = [];

  constructor() { super('SecurityLog'); }

  onEvent(event, ticket, turnstile) {
    if (event === 'rejected') {
      const msg = `${ticket.visitor.name} attempted entry at [${turnstile.location}] with a '${ticket.status}' ticket.`;
      this.#alerts.push({ msg, ticket, at: new Date() });
      console.log(`  [Observer:Security] ALERT — ${msg}`);
    }
  }

  getAlerts() { return [...this.#alerts]; }
}
