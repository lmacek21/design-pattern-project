import { Command } from './Command.js';

export class SponsorshipCommand extends Command {
  #sponsor;
  #amount;
  #target;
  #executed = false;

  constructor(sponsor, amount, target) {
    super('Sponsorship');
    this.#sponsor = sponsor;
    this.#amount  = amount;
    this.#target  = target;   // Animal | Pavilion | string (e.g. 'zoo general fund')
  }

  execute() {
    this.executedAt = new Date();
    this.#sponsor.recordContribution(this.#amount, this.#target);
    this.#executed  = true;
    const label = this.#target?.name ?? String(this.#target);
    console.log(`  [Cmd:Sponsorship] ${this.#sponsor.name} → $${this.#amount} for '${label}'.`);
    return { sponsor: this.#sponsor, amount: this.#amount, target: this.#target };
  }

  undo() {
    if (!this.#executed) return;
    this.#sponsor.removeLastContribution();
    const label = this.#target?.name ?? String(this.#target);
    console.log(`  [Cmd:Sponsorship:UNDO] Reversed $${this.#amount} from ${this.#sponsor.name} for '${label}'.`);
  }
}
