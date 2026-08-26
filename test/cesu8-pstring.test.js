/* eslint-env mocha */

const assert = require('assert')
const ProtoDef = require('../src/protodef')
const { ProtoDefCompiler } = require('../src/compiler')

function makePString (payload) {
  return Buffer.concat([Buffer.from([payload.length]), payload])
}

describe('CESU-8 pstring decoding', function () {
  const cesu8Glyph = Buffer.from([0xed, 0xa0, 0xbd, 0xed, 0xb4, 0xb1]) // U+1F531 🔱

  it('recovers supplementary symbols in interpreted decoders', function () {
    const proto = new ProtoDef(false)
    const result = proto.read(makePString(cesu8Glyph), 0, ['pstring', { countType: 'varint' }])
    assert.strictEqual(result.value, '🔱')
  })

  it('recovers supplementary symbols in compiled decoders', function () {
    const compiler = new ProtoDefCompiler()
    compiler.addProtocol({ types: { message: ['pstring', { countType: 'varint' }] } }, [])
    const proto = compiler.compileProtoDefSync()
    const result = proto.read(makePString(cesu8Glyph), 0, 'message')
    assert.strictEqual(result.value, '🔱')
  })

  it('leaves standard UTF-8 unchanged', function () {
    const proto = new ProtoDef(false)
    const payload = Buffer.from('🔱海王🔱', 'utf8')
    const result = proto.read(makePString(payload), 0, ['pstring', { countType: 'varint' }])
    assert.strictEqual(result.value, '🔱海王🔱')
  })
})
