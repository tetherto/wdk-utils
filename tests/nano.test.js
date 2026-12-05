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

import { validateNanoAddress } from '../src/address-validation/nano'

// The Nano genesis account (public key E89208DD038FBB269987689621D52292AE9C35941A7484756ECCED92A65093BA).
const GENESIS = 'nano_3t6k35gi95xu6tergt6p69ck76ogmitsa8mnijtpxm9fkcm736xtoncuohr3'
// The same account under the legacy prefix.
const GENESIS_LEGACY = 'xrb_3t6k35gi95xu6tergt6p69ck76ogmitsa8mnijtpxm9fkcm736xtoncuohr3'
// The all-zero public key (the burn address) and the all-ones public key: the two ends of the key range.
const BURN = 'nano_1111111111111111111111111111111111111111111111111111hifc8npp'
const MAX_KEY = 'nano_3zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzc3yoon41'

const ok = { success: true, type: 'nano' }

describe('validateNanoAddress', () => {
  test('accepts nano_ addresses across the key range', () => {
    expect(validateNanoAddress(GENESIS)).toEqual(ok)
    expect(validateNanoAddress(BURN)).toEqual(ok)
    expect(validateNanoAddress(MAX_KEY)).toEqual(ok)
  })

  test('accepts the legacy xrb_ prefix', () => {
    expect(validateNanoAddress(GENESIS_LEGACY)).toEqual(ok)
  })

  test('trims surrounding whitespace', () => {
    expect(validateNanoAddress(`  ${GENESIS}\n`)).toEqual(ok)
  })

  test('returns INVALID_CHECKSUM when the checksum or the key is altered', () => {
    expect(validateNanoAddress(GENESIS.slice(0, -1) + '4')).toEqual({ success: false, reason: 'INVALID_CHECKSUM' })
    expect(validateNanoAddress(GENESIS.replace('3t6k', '3t6m'))).toEqual({ success: false, reason: 'INVALID_CHECKSUM' })
    expect(validateNanoAddress(BURN.slice(0, -8) + MAX_KEY.slice(-8))).toEqual({ success: false, reason: 'INVALID_CHECKSUM' })
  })

  test('returns INVALID_FORMAT for structurally invalid addresses', () => {
    expect(validateNanoAddress(GENESIS.slice(0, -1))).toEqual({ success: false, reason: 'INVALID_FORMAT' }) // too short
    expect(validateNanoAddress(GENESIS + '1')).toEqual({ success: false, reason: 'INVALID_FORMAT' }) // too long
    expect(validateNanoAddress(GENESIS.replace('nano_', 'xno_'))).toEqual({ success: false, reason: 'INVALID_FORMAT' }) // unknown prefix
    expect(validateNanoAddress(GENESIS.slice(5))).toEqual({ success: false, reason: 'INVALID_FORMAT' }) // no prefix
    expect(validateNanoAddress('nano_4' + GENESIS.slice(6))).toEqual({ success: false, reason: 'INVALID_FORMAT' }) // key overflows 256 bits
    expect(validateNanoAddress(GENESIS.slice(0, 10) + '0' + GENESIS.slice(11))).toEqual({ success: false, reason: 'INVALID_FORMAT' }) // "0" is not in the alphabet
    expect(validateNanoAddress(GENESIS.slice(0, 10) + 'l' + GENESIS.slice(11))).toEqual({ success: false, reason: 'INVALID_FORMAT' }) // "l" is not in the alphabet
    expect(validateNanoAddress(GENESIS.toUpperCase())).toEqual({ success: false, reason: 'INVALID_FORMAT' }) // addresses are lowercase
  })

  test('returns EMPTY_ADDRESS for empty or whitespace-only input', () => {
    expect(validateNanoAddress('')).toEqual({ success: false, reason: 'EMPTY_ADDRESS' })
    expect(validateNanoAddress('   ')).toEqual({ success: false, reason: 'EMPTY_ADDRESS' })
  })

  test('returns INVALID_FORMAT for non-string input', () => {
    expect(validateNanoAddress(null)).toEqual({ success: false, reason: 'INVALID_FORMAT' })
    expect(validateNanoAddress(undefined)).toEqual({ success: false, reason: 'INVALID_FORMAT' })
    expect(validateNanoAddress(42)).toEqual({ success: false, reason: 'INVALID_FORMAT' })
  })
})
