import { describe, expect, it } from '@jest/globals'

import * as root from '@tetherto/wdk-utils'
import * as bolt11 from '@tetherto/wdk-utils/bolt11'

describe('package exports', () => {
  it('exports validateLightningInvoice but not the other bolt11 helpers from the root', () => {
    expect(root.validateLightningInvoice).toBe(bolt11.validateLightningInvoice)
    expect(root).not.toHaveProperty('decode')
    expect(root).not.toHaveProperty('encode')
    expect(root).not.toHaveProperty('sign')
    expect(root).not.toHaveProperty('getHashToSign')
  })

  it('exports the bolt11 helpers from the bolt11 subpath', () => {
    expect(Object.keys(bolt11).sort()).toEqual(['decode', 'encode', 'getHashToSign', 'sign', 'validateLightningInvoice'])
  })
})
