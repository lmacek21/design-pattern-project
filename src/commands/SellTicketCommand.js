import { Command } from './Command.js';

export class SellTicketCommand extends Command {
  #ticket;
  #register;

  constructor(ticket, register) {
    super('SellTicket');
    this.#ticket   = ticket;
    this.#register = register;
  }

  execute() {
    this.executedAt = new Date();
    this.#register.addTicket(this.#ticket);
    console.log(`  [Cmd:SellTicket] ${this.#ticket.id.slice(0, 8)} → ${this.#ticket.visitor.name} (${this.#ticket.tariff}, $${this.#ticket.price}, ${this.#ticket.channel}).`);
    return this.#ticket;
  }

  undo() {
    this.#register.removeTicket(this.#ticket);
    this.#ticket.refund();
    console.log(`  [Cmd:SellTicket:UNDO] ${this.#ticket.id.slice(0, 8)} removed & refunded (${this.#ticket.visitor.name}).`);
  }
}
