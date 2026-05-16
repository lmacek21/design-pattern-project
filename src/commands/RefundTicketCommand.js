import { Command } from './Command.js';

export class RefundTicketCommand extends Command {
  #ticket;
  #previousStatus;

  constructor(ticket) {
    super('RefundTicket');
    this.#ticket = ticket;
  }

  execute() {
    this.executedAt      = new Date();
    this.#previousStatus = this.#ticket.status;
    this.#ticket.refund();
    console.log(`  [Cmd:RefundTicket] ${this.#ticket.id.slice(0, 8)} refunded (${this.#ticket.visitor.name}, was: ${this.#previousStatus}).`);
    return this.#ticket;
  }

  undo() {
    this.#ticket.status = this.#previousStatus;
    console.log(`  [Cmd:RefundTicket:UNDO] ${this.#ticket.id.slice(0, 8)} restored to '${this.#previousStatus}'.`);
  }
}
