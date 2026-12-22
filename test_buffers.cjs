const test = require("node:test");
const assert = require("node:assert/strict");
const {simulateTiles} = require("./website/buffers.js");

test("all tile timings conserve eight tiles and preserve FIFO order", () => {
  for (let read = 1; read <= 4; read++) {
    for (let math = 1; math <= 4; math++) {
      for (let write = 1; write <= 4; write++) {
        const times = [read, math, write];
        const frames = simulateTiles(times);
        const first = read + math + write;
        const period = Math.max(...times);
        assert.equal(frames.length - 1, first + 7 * period);
        frames.forEach(({workers, queues, done}, tick) => {
          assert.equal(done, Math.max(0, 1 + Math.floor((tick - first) / period)));
          assert.ok(queues.every(q => q.length <= 2));
          const inFlight = [workers[2]?.tile, ...queues[1], workers[1]?.tile,
                            ...queues[0], workers[0]?.tile].filter(Boolean);
          assert.deepEqual(inFlight, Array.from({length:inFlight.length}, (_, i) => done + i + 1));
          assert.ok(done + inFlight.length <= 8);
        });
      }
    }
  }
});

test("slow output blocks compute and slow compute blocks reads", () => {
  for (const [times, worker] of [[[1,1,4], 1], [[1,4,1], 0]]) {
    assert.ok(simulateTiles(times).some(frame =>
      frame.workers[worker]?.remaining === 0 && frame.queues[worker].length === 2));
  }
});
