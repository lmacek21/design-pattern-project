export class Pavilion {
  #animals = [];
  #species = [];

  constructor(name, capacity, species) {
    this.id       = crypto.randomUUID();
    this.name     = name;
    this.capacity = capacity;   // max number of animals
    this.#species = [...species];
  }

  acceptsSpecies(species) { return this.#species.includes(species); }
  isFull()                { return this.#animals.length >= this.capacity; }
  get occupancy()         { return this.#animals.length; }

  addAnimal(animal) {
    if (!this.acceptsSpecies(animal.species)) {
      console.log(`  [Pavilion:${this.name}] Rejected '${animal.name}' — species '${animal.species}' not supported here.`);
      return false;
    }
    if (this.isFull()) {
      console.log(`  [Pavilion:${this.name}] Rejected '${animal.name}' — at animal capacity (${this.capacity}).`);
      return false;
    }
    this.#animals.push(animal);
    animal.assignToPavilion(this);
    console.log(`  [Pavilion:${this.name}] Registered ${animal.name} (${animal.species}). [${this.#animals.length}/${this.capacity}]`);
    return true;
  }

  getAnimals() { return [...this.#animals]; }
}
