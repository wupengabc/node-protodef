/**
 * Decode protocol strings while recovering valid Java CESU-8 surrogate pairs.
 *
 * Java chat components can contain supplementary Unicode characters encoded as
 * two three-byte surrogate sequences. Node's strict UTF-8 decoder replaces
 * those six bytes with six U+FFFD characters, even though the pair represents
 * one valid Unicode code point.
 */
function decodeMinecraftString (buffer, start, end, encoding = 'utf8') {
  if (encoding !== 'utf8' && encoding !== 'utf-8') return buffer.toString(encoding, start, end)

  let value = ''
  let cursor = start
  let segmentStart = start

  while (cursor + 5 < end) {
    const isHighSurrogate = buffer[cursor] === 0xed && buffer[cursor + 1] >= 0xa0 && buffer[cursor + 1] <= 0xaf && (buffer[cursor + 2] & 0xc0) === 0x80
    const isLowSurrogate = buffer[cursor + 3] === 0xed && buffer[cursor + 4] >= 0xb0 && buffer[cursor + 4] <= 0xbf && (buffer[cursor + 5] & 0xc0) === 0x80

    if (!isHighSurrogate || !isLowSurrogate) {
      cursor++
      continue
    }

    value += buffer.toString('utf8', segmentStart, cursor)
    const high = ((buffer[cursor] & 0x0f) << 12) | ((buffer[cursor + 1] & 0x3f) << 6) | (buffer[cursor + 2] & 0x3f)
    const low = ((buffer[cursor + 3] & 0x0f) << 12) | ((buffer[cursor + 4] & 0x3f) << 6) | (buffer[cursor + 5] & 0x3f)
    value += String.fromCodePoint(0x10000 + ((high - 0xd800) << 10) + low - 0xdc00)

    cursor += 6
    segmentStart = cursor
  }

  return value + buffer.toString('utf8', segmentStart, end)
}

module.exports = { decodeMinecraftString }
