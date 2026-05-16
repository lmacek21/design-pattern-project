export class Zoo {
  #pavilions  = [];
  #zookeepers = [];

  constructor(name) {
    this.id   = crypto.randomUUID();
    this.name = name;
  }

  addPavilion(pavilion)    { this.#pavilions.push(pavilion); }
  addZookeeper(zookeeper)  { this.#zookeepers.push(zookeeper); }

  findPavilionForSpecies(species) {
    return this.#pavilions.find(p => p.acceptsSpecies(species)) ?? null;
  }

  getPavilions()  { return [...this.#pavilions]; }
  getZookeepers() { return [...this.#zookeepers]; }
}
