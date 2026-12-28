import assert from 'node:assert/strict'
import { parseSample } from './windows.mjs'
assert.equal(parseSample('"(PDH-CSV 4.0)","Memory"'), null)
assert.equal(parseSample('"date"," "'), null)
assert.deepEqual(parseSample('"date","90.6","10","20","5","15"'),
  { percent: 91, network: { down: 30, up: 20 } })
assert.deepEqual(parseSample('"date","88,2"'), { percent: 88, network: null })
