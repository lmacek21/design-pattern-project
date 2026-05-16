export class Visitor {
  constructor(name, email) {
    this.id    = crypto.randomUUID();
    this.name  = name;
    this.email = email ?? null;
  }
}
