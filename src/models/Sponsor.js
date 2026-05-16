export class Sponsor {
  #contributions = [];

  constructor(name, type) {
    this.id   = crypto.randomUUID();
    this.name = name;
    this.type = type;   // 'individual' | 'corporate' | 'foundation'
  }

  recordContribution(amount, target) {
    this.#contributions.push({ amount, target, date: new Date() });
  }

  removeLastContribution() { this.#contributions.pop(); }

  get total()          { return this.#contributions.reduce((s, c) => s + c.amount, 0); }
  getContributions()   { return [...this.#contributions]; }
}
