export class ZooObserver {
  constructor(name) {
    if (new.target === ZooObserver) throw new Error('ZooObserver is abstract');
    this.name = name;
  }

  // event: 'validated' | 'rejected'
  onEvent(_event, _ticket, _turnstile) {}
}
