export class Zookeeper {
  #allowedSpecies = [];

  constructor(name, allowedSpecies) {
    this.id              = crypto.randomUUID();
    this.name            = name;
    this.#allowedSpecies = [...allowedSpecies];
  }

  canFeed(animal) { return this.#allowedSpecies.includes(animal.species); }

  feed(animal) {
    if (!this.canFeed(animal)) {
      console.log(`  [Zookeeper:${this.name}] Not authorized to feed '${animal.species}'.`);
      return false;
    }
    animal.lastFedAt = new Date();
    console.log(`  [Zookeeper:${this.name}] Fed ${animal.name} (${animal.species}).`);
    return true;
  }

  getAllowedSpecies() { return [...this.#allowedSpecies]; }
}
