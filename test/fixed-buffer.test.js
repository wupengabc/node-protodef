/* eslint-env mocha */

const assert = require('assert')
const ProtoDef = require('../src/protodef')
const { ProtoDefCompiler } = require('../src/compiler')

describe('fixed-size buffer', function () {
  for (const compiled of [false, true]) {
    it(`checks fixed counts without changing length-prefixed buffers (compiled=${compiled})`, function () {
      const schema = {
        types: {
          signature: ['buffer', { count: 32 }],
          empty: ['buffer', { count: 0 }],
          variable: ['buffer', { countType: 'varint' }]
        }
      }
      const codec = compiled ? new ProtoDefCompiler() : new ProtoDef(false)
      codec.addProtocol(schema, [])
      const proto = compiled ? codec.compileProtoDefSync() : codec
      const signature = Buffer.alloc(32, 0xa1)
      assert.deepStrictEqual(proto.createPacketBuffer('signature', signature), signature)
      assert.deepStrictEqual(proto.parsePacketBuffer('signature', signature).data, signature)
      for (const length of [31, 33]) {
        assert.throws(() => proto.sizeOf(Buffer.alloc(length), 'signature'), /Expected 32 bytes/)
        assert.throws(() => proto.write(Buffer.alloc(length), Buffer.alloc(40), 0, 'signature'), /Expected 32 bytes/)
      }
      assert.throws(() => proto.parsePacketBuffer('signature', Buffer.alloc(31)), err => err.partialReadError)
      assert.deepStrictEqual(proto.parsePacketBuffer('empty', Buffer.alloc(0)).data, Buffer.alloc(0))
      assert.deepStrictEqual(proto.createPacketBuffer('variable', Buffer.from([11])), Buffer.from([1, 11]))
    })
  }
})
