export class Command {
  constructor(name) {
    if (new.target === Command) throw new Error('Command is abstract');
    this.name       = name;
    this.executedAt = null;
  }

  execute() { throw new Error('execute() is abstract'); }
  undo()    { throw new Error('undo() is abstract'); }
}
