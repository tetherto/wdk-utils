// Copyright 2026 Tether Operations Limited
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
'use strict'

import { blake2b } from '@noble/hashes/blake2.js'

/** @typedef {import("./types.js").AddressValidationFailure} NanoAddressValidationFailure */
/** @typedef {{ success: true, type: 'nano' }} NanoAddressValidationSuccess */
/** @typedef {NanoAddressValidationSuccess | NanoAddressValidationFailure} NanoAddressValidationResult */

// Nano's base32 alphabet (no 0, 2, l, v).
const ALPHABET = '13456789abcdefghijkmnopqrstuwxyz'

// "nano_" (or the legacy "xrb_") + 52 chars of public key + 8 chars of checksum.
// The key is 256 bits stored in 260, so its first character carries only one bit: "1" or "3".
const ADDRESS_RE = /^(?:nano|xrb)_[13][13456789abcdefghijkmnopqrstuwxyz]{59}$/

const KEY_CHARS = 52
const KEY_LENGTH = 32
const CHECKSUM_LENGTH = 5

/**
 * Decodes Nano base32 characters into a big-endian byte array of the given length.
 * @param {string} chars
 * @param {number} length
 * @returns {Uint8Array}
 */
function _decode (chars, length) {
  let value = 0n
  for (const char of chars) {
    value = (value << 5n) | BigInt(ALPHABET.indexOf(char))
  }
  const bytes = new Uint8Array(length)
  for (let i = length - 1; i >= 0; i--) {
    bytes[i] = Number(value & 0xffn)
    value >>= 8n
  }
  return bytes
}

/**
 * Validates a Nano (XNO) account address: the `nano_` prefix (or the legacy
 * `xrb_` prefix, which encodes the same account), a 52-character base32 public
 * key and an 8-character checksum, which must equal the 5-byte Blake2b hash of
 * the public key in reverse byte order.
 *
 * @param {string} address The address to validate.
 * @returns {NanoAddressValidationResult}
 */
export function validateNanoAddress (address) {
  if (typeof address !== 'string') {
    return { success: false, reason: 'INVALID_FORMAT' }
  }
  const trimmed = address.trim()
  if (trimmed.length === 0) {
    return { success: false, reason: 'EMPTY_ADDRESS' }
  }
  if (!ADDRESS_RE.test(trimmed)) {
    return { success: false, reason: 'INVALID_FORMAT' }
  }

  const body = trimmed.slice(trimmed.indexOf('_') + 1)
  const publicKey = _decode(body.slice(0, KEY_CHARS), KEY_LENGTH)
  const checksum = _decode(body.slice(KEY_CHARS), CHECKSUM_LENGTH)
  const expected = blake2b(publicKey, { dkLen: CHECKSUM_LENGTH }).reverse()

  for (let i = 0; i < CHECKSUM_LENGTH; i++) {
    if (checksum[i] !== expected[i]) {
      return { success: false, reason: 'INVALID_CHECKSUM' }
    }
  }

  return { success: true, type: 'nano' }
}
