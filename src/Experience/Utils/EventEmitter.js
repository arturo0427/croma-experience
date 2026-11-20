export default class EventEmitter {
  constructor() {
    this.events = new Map();
  }

  on(eventName, callback) {
    if (!this.events.has(eventName)) {
      this.events.set(eventName, []);
    }

    this.events.get(eventName).push(callback);
  }

  off(eventName, callback) {
    const callbacks = this.events.get(eventName);

    if (!callbacks) return;

    const filteredCallbacks = callbacks.filter(
      (currentCallback) => currentCallback !== callback,
    );

    this.events.set(eventName, filteredCallbacks);
  }

  trigger(eventName, ...args) {
    const callbacks = this.events.get(eventName);

    if (!callbacks) return;

    callbacks.forEach((callback) => {
      callback(...args);
    });
  }

  destroy() {
    this.events.clear();
  }
}
