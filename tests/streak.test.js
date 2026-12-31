// Run with: node --test
// Loads the real script.js with a minimal stand-in for the browser page.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'script.js'), 'utf8');

function loadApp(startTime) {
  let clock = startTime;
  class FakeDate extends Date {
    constructor(...args) {
      super(...(args.length ? args : [clock]));
    }
  }

  const element = () => ({
    style: {},
    value: '',
    innerHTML: '',
    textContent: '',
    elements: { namedItem: () => null },
    addEventListener() {},
    querySelectorAll: () => []
  });
  const elements = {};
  const stored = {};
  const context = vm.createContext({
    Date: FakeDate,
    crypto: { randomUUID: () => 'test-id' },
    structuredClone,
    document: {
      getElementById: id => (elements[id] ??= element())
    },
    localStorage: {
      getItem: key => stored[key] ?? null,
      setItem: (key, value) => { stored[key] = value; },
      removeItem: key => { delete stored[key]; }
    }
  });
  vm.runInContext(source, context);

  return {
    activityAt(time) {
      clock = time;
      vm.runInContext('updateStreak()', context);
    },
    streaks: () => JSON.parse(vm.runInContext('JSON.stringify(state.streaks)', context)),
    nextDate: days => vm.runInContext(`nextDate(${days})`, context)
  };
}

function streakAfter(times) {
  const app = loadApp(times[0]);
  times.forEach(app.activityAt);
  return app.streaks();
}

function inTimeZone(zone, run) {
  const previous = process.env.TZ;
  process.env.TZ = zone;
  try {
    run();
  } finally {
    if (previous === undefined) delete process.env.TZ;
    else process.env.TZ = previous;
  }
}

test('India: 1 am and 10 am on the same day count as one day', () => {
  inTimeZone('Asia/Kolkata', () => {
    const streaks = streakAfter(['2026-08-10T01:00', '2026-08-10T10:00']);
    assert.deepEqual(streaks.dailyActivity, { '2026-08-10': 2 });
    assert.equal(streaks.current, 1);
  });
});

test('India: 10 am and then 1 am the next day count as two days', () => {
  inTimeZone('Asia/Kolkata', () => {
    assert.equal(streakAfter(['2026-08-10T10:00', '2026-08-11T01:00']).current, 2);
  });
});

test('New York: 10 am and 10 pm on the same day count as one day', () => {
  inTimeZone('America/New_York', () => {
    assert.equal(streakAfter(['2026-08-10T10:00', '2026-08-10T22:00']).current, 1);
  });
});

test('a missed day restarts the current streak and keeps the longest', () => {
  inTimeZone('Asia/Kolkata', () => {
    const streaks = streakAfter(['2026-08-10T10:00', '2026-08-11T10:00', '2026-08-13T10:00']);
    assert.equal(streaks.current, 1);
    assert.equal(streaks.longest, 2);
  });
});

test('nextDate counts from the local date', () => {
  inTimeZone('Asia/Kolkata', () => {
    assert.equal(loadApp('2026-08-10T01:00').nextDate(3), '2026-08-13');
  });
});
