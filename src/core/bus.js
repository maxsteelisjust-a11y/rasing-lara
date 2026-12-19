// Tiny event bus so systems, scenes and UI talk without importing each other.
const handlers = {};
export const bus = {
  on(evt, fn) { (handlers[evt] ||= []).push(fn); return () => bus.off(evt, fn); },
  off(evt, fn) { handlers[evt] = (handlers[evt] || []).filter((f) => f !== fn); },
  emit(evt, data) { (handlers[evt] || []).forEach((fn) => fn(data)); },
};
