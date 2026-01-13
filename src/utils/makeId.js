let counter = 0;

export function makeId(prefix = "id") {
  return `${prefix}-${Date.now()}-${++counter}`;
}
