import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EntityTabs } from './EntityTabs'

describe('EntityTabs', () => {
  it('isolates selection between ECL and MDO', async () => {
    const user = userEvent.setup()
    let active = 'ecl'
    const { rerender } = render(
      <EntityTabs
        tabs={[
          { id: 'ecl', code: 'ECL' },
          { id: 'mdo', code: 'MDO' },
        ]}
        activeId={active}
        onChange={(id) => {
          active = id
        }}
      />,
    )

    expect(screen.getByRole('tab', { name: 'ECL' })).toHaveAttribute('aria-selected', 'true')
    await user.click(screen.getByRole('tab', { name: 'MDO' }))
    rerender(
      <EntityTabs
        tabs={[
          { id: 'ecl', code: 'ECL' },
          { id: 'mdo', code: 'MDO' },
        ]}
        activeId={active}
        onChange={(id) => {
          active = id
        }}
      />,
    )
    expect(screen.getByRole('tab', { name: 'MDO' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'ECL' })).toHaveAttribute('aria-selected', 'false')
  })
})
