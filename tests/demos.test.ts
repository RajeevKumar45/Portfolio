import assert from 'node:assert/strict';
import { test } from 'node:test';
import { encodeBeacon, scoreUrgency, toHex, type Beacon } from '../src/demos/beacon.ts';
import { codeVersions } from '../src/demos/codeTrace.ts';
import { changesInWindow, confirmOnSite, expirePending, initialGuardState, requestSetpoint } from '../src/demos/guard.ts';
import { EXAMPLE_ECG, isEligible, qtc } from '../src/demos/qtc.ts';
import { accuracy, countCorrect, wordsPerMinute } from '../src/demos/typing.ts';

const T0 = 1_000_000;

test('guard rejects the 110 °C attack and leaves the freezer alone', () => {
  const { state, verdict } = requestSetpoint(initialGuardState, 110, T0);
  assert.equal(verdict.result, 'rejected');
  assert.equal(verdict.rule, 'range');
  assert.deepEqual(state, initialGuardState);
});

test('guard limits: range edges, step, interval', () => {
  assert.equal(requestSetpoint(initialGuardState, -24.9, T0).verdict.rule, 'range');
  assert.equal(requestSetpoint(initialGuardState, -40.1, T0).verdict.rule, 'range');
  assert.equal(requestSetpoint(initialGuardState, -36, T0).verdict.rule, 'step');
  assert.equal(requestSetpoint(initialGuardState, -35, T0).verdict.result, 'accepted');
  const first = requestSetpoint(initialGuardState, -32, T0).state;
  assert.equal(requestSetpoint(first, -33, T0 + 4_999).verdict.rule, 'interval');
  assert.equal(requestSetpoint(first, -33, T0 + 5_000).verdict.result, 'accepted');
});

test('guard stops the fourth remote change in 24 hours, then allows it later', () => {
  let state = initialGuardState;
  for (const [index, value] of [-31, -32, -33].entries()) {
    const decision = requestSetpoint(state, value, T0 + index * 6_000);
    assert.equal(decision.verdict.result, 'accepted');
    state = decision.state;
  }
  assert.equal(changesInWindow(state, T0 + 18_000), 3);
  assert.equal(requestSetpoint(state, -34, T0 + 18_000).verdict.rule, 'budget');
  assert.equal(requestSetpoint(state, -34, T0 + 86_400_000 + 12_000).verdict.result, 'accepted');
});

test('guard holds a change near the limit until it is confirmed on site', () => {
  assert.equal(requestSetpoint(initialGuardState, -28, T0).verdict.result, 'accepted');
  const held = requestSetpoint(initialGuardState, -27.5, T0);
  assert.equal(held.verdict.result, 'held');
  assert.equal(held.state.setpoint, -30);
  assert.equal(requestSetpoint(held.state, -31, T0 + 1_000).verdict.rule, 'waiting');
  const confirmed = confirmOnSite(held.state, T0 + 2_000);
  assert.equal(confirmed.state.setpoint, -27.5);
  assert.equal(confirmed.state.pending, null);
  assert.equal(changesInWindow(confirmed.state, T0 + 2_000), 1);
  assert.notEqual(expirePending(held.state, T0 + 119_999).pending, null);
  assert.equal(expirePending(held.state, T0 + 120_000).pending, null);
});

test('QTc matches the published values for ECG #248', () => {
  const at = (formula: Parameters<typeof qtc>[2]) => Math.round(qtc(EXAMPLE_ECG.qtMs, EXAMPLE_ECG.heartRate, formula));
  assert.equal(at('Bazett'), 461);
  assert.equal(at('Fridericia'), 426);
  assert.equal(at('Hodges'), 427);
  assert.equal(at('Framingham'), 422);
  assert.equal(isEligible(461, 450), false);
  assert.equal(isEligible(426, 450), true);
  assert.equal(isEligible(450, 450), true);
  assert.equal(qtc(400, 60, 'Bazett'), 400);
});

const calm: Beacon = {
  sessionId: 0xa3f1, battery: 90, minutesStill: 0, status: 'moving',
  injured: false, trapped: false, breathing: false, fall: false, companions: 0,
};

test('beacon packs into the documented five bytes', () => {
  assert.deepEqual(encodeBeacon(calm).map(toHex), ['A3', 'F1', '5A', '00', '00']);
  const urgent: Beacon = { ...calm, battery: 25, minutesStill: 20, status: 'sos', injured: true, trapped: true, breathing: true, fall: true, companions: 3 };
  assert.deepEqual(encodeBeacon(urgent), [0xa3, 0xf1, 25 | 0x80, 20, 2 | 4 | 8 | 16 | (3 << 5)]);
  assert.equal(encodeBeacon({ ...calm, minutesStill: 500 })[3], 127);
});

test("urgency matches the examples in Vigil's source", () => {
  const score = (changes: Partial<Beacon>) => scoreUrgency({ ...calm, ...changes });
  assert.deepEqual([score({ status: 'sos' }).score, score({ status: 'sos' }).tier], [50, 'High']);
  assert.deepEqual([score({ status: 'sos', minutesStill: 20 }).score, score({ status: 'sos', minutesStill: 20 }).tier], [60, 'Critical']);
  assert.deepEqual([score({ status: 'sos', battery: 25 }).score, score({ status: 'sos', battery: 25 }).tier], [65, 'Critical']);
  assert.deepEqual([score({ status: 'still', minutesStill: 30 }).score, score({ status: 'still', minutesStill: 30 }).tier], [40, 'High']);
  assert.deepEqual([score({}).score, score({}).tier], [0, 'Stable']);
});

test('typing speed and accuracy', () => {
  assert.equal(wordsPerMinute(250, 60), 50);
  assert.equal(wordsPerMinute(10, 0), 0);
  assert.equal(accuracy(9, 10), 90);
  assert.equal(accuracy(0, 0), 100);
  assert.equal(countCorrect('hxllo', 'hello'), 4);
});

test('CodeLens paths start at the request, end at the query, and point at real lines', () => {
  assert.deepEqual(
    codeVersions.map((version) => [version.id, version.verdict, version.trace.length]),
    [
      ['written', 'Changes needed', 5],
      ['strip', 'Changes needed', 6],
      ['allow', 'Needs a look', 0],
      ['separate', 'Ready to merge', 0],
    ],
  );
  for (const version of codeVersions) {
    const lineOf = (index: number) => version.code[version.trace.at(index)!.line - 1]!;
    if (version.trace.length > 0) {
      assert.match(lineOf(0), /req\.query/);
      assert.match(lineOf(-1), /db\.query\("SELECT .* \+ where\)/);
    }
    for (const step of version.trace) assert.ok(version.code[step.line - 1]?.trim(), `${version.id} line ${step.line}`);
  }
});
