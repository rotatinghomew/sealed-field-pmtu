import assert from 'node:assert/strict';
import test from 'node:test';
import { readRecords, startPeer } from '../local/peer.mjs';

import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

test('路径代次、重合片段和实发对象字节可以独立核实', async () => {
  const data = await readRecords();
  const raw = new Map();
  for (const object of data.objects) {
    const source = await readFile(new URL('../data/objects/' + object.file, import.meta.url));
    assert.equal(source.length, object.bytes);
    assert.equal(createHash('sha256').update(source).digest('hex'), object.digest);
    raw.set(object.object, source);
  }
  let alteredRange = false;
  for (const item of data.fragmentObservations) {
    const payload = Buffer.from(item.data, 'base64');
    assert.equal(payload.length, item.until - item.start);
    const original = raw.get(item.object).subarray(item.start, item.until);
    if (!payload.equals(original)) alteredRange = true;
    assert.ok(data.sent.some(packet => packet.packet === item.packet && packet.path === item.path && packet.epoch === item.epoch));
  }
  assert.equal(alteredRange, true);
  assert.equal(new Set(data.sent.filter(item => item.packet === 'z3').map(item => item.epoch)).size, 2);
});

test('观察端从回环地址收到原样合成消息', async t => {
  const observations = await readRecords();
  const entries = Object.values(observations).find(value => Array.isArray(value) && value.length);
  const payload = Buffer.from(JSON.stringify(entries[0]));
  const receiver = await startPeer();
  t.after(() => receiver.close());
  const response = await fetch(receiver.base + '/observe', { method: 'POST', body: payload });
  assert.equal(response.status, 202);
  const received = await (await fetch(receiver.base + '/observations')).json();
  assert.equal(received.length, 1);
  assert.deepEqual(Buffer.from(received[0].body, 'base64'), payload);
});
