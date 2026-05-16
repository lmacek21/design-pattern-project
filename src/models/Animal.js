export class Animal {
  constructor(name, species, age) {
    this.id           = crypto.randomUUID();
    this.name         = name;
    this.species      = species;
    this.age          = age;
    this.weight       = null;
    this.healthStatus = 'healthy';
    this.pavilion     = null;
    this.lastFedAt    = null;
  }

  assignToPavilion(pavilion) { this.pavilion = pavilion; }
}
