// IntersectionObserver giả: test chủ động báo phần tử vào/ra khung nhìn.
export function installFakeObserver() {
  const instances = [];
  class FakeObserver {
    constructor(callback, options) { Object.assign(this, { callback, options, targets: [], disconnected: false }); instances.push(this); }
    observe(el) { this.targets.push(el); }
    disconnect() { this.disconnected = true; }
    emit(isIntersecting) { this.callback([{ isIntersecting, target: this.targets[0] }]); }
  }
  vi.stubGlobal("IntersectionObserver", FakeObserver);
  return instances;
}
