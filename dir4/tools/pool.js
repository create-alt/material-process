// 子プロセスのプール: run(job) が Promise を返す。
const { fork } = require("child_process");
const path = require("path");
function createPool(n) {
  const idle = [], queue = [], pending = new Map();
  let seq = 0;
  for (let i = 0; i < n; i++) {
    const w = fork(path.join(__dirname, "eval_worker.js"));
    w.on("message", (m) => { const p = pending.get(m.id); pending.delete(m.id); idle.push(w); p(m.result); pump(); });
    idle.push(w);
  }
  function pump() {
    while (idle.length && queue.length) {
      const w = idle.pop(), [job, resolve] = queue.shift(), id = ++seq;
      pending.set(id, resolve);
      w.send(Object.assign({ id }, job));
    }
  }
  return {
    run: (job) => new Promise((resolve) => { queue.push([job, resolve]); pump(); }),
    close: () => { for (const w of idle) w.kill(); },
  };
}
module.exports = { createPool };
