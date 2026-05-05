if (typeof global.URL !== 'undefined') {
  const desc = Object.getOwnPropertyDescriptor(global.URL.prototype, 'protocol');
  if (desc && !desc.set) {
    Object.defineProperty(global.URL.prototype, 'protocol', {
      ...desc,
      set() {},
    });
  }
}
