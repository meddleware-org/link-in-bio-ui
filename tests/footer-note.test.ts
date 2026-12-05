// @vitest-environment jsdom
// The footer note: the report form is always linked, and the operator's abuse address is shown only when the instance gives one.
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import FooterNote from '../src/components/FooterNote.vue'

describe('FooterNote', () => {
  it('shows the abuse address beside the report form when the operator gives one', () => {
    const text = mount(FooterNote, { props: { abuse: 'abuse@example.org' } }).text()
    expect(text).toContain('Report a page')
    expect(text).toContain('Abuse reports: abuse@example.org')
  })

  it('shows no abuse line without an address', () => {
    expect(mount(FooterNote, { props: { abuse: null } }).text()).not.toContain('Abuse reports')
  })
})
