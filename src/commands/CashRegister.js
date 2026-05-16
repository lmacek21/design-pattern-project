export class CashRegister {
  #history   = [];
  #undoStack = [];
  #tickets   = [];

  constructor(id) {
    this.id = id;
    console.log(`  [CashRegister:${this.id}] Initialized.`);
  }

  addTicket(ticket)    { this.#tickets.push(ticket); }
  removeTicket(ticket) { this.#tickets = this.#tickets.filter(t => t !== ticket); }
  getTickets()         { return [...this.#tickets]; }

  execute(command) {
    const result = command.execute();
    this.#history.push(command);
    this.#undoStack.push(command);
    return result;
  }

  undoLast() {
    const cmd = this.#undoStack.pop();
    if (!cmd) { console.log(`  [CashRegister:${this.id}] Nothing to undo.`); return; }
    cmd.undo();
  }

  getHistory()  { return [...this.#history]; }

  getAuditLog() {
    return this.#history.map(c => ({
      command:    c.name,
      executedAt: c.executedAt,
    }));
  }

  totalRevenue() {
    return +this.#tickets
      .filter(t => t.status !== 'refunded')
      .reduce((s, t) => s + t.price, 0)
      .toFixed(2);
  }
}
