import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EstimationProvider } from '../../context/EstimationContext'
import { PageSubmitBar } from './FormFooter'
import { useSubmitEstimation } from '../../hooks/useSubmitEstimation'
import { createEmptyEstimation } from '../../utils/factories'
import { useEstimationState } from '../../context/EstimationContext'

function SubmitHarness() {
  const { submit, submitting } = useSubmitEstimation()
  const { statusMessage, errors } = useEstimationState()
  return (
    <div>
      <PageSubmitBar
        submitting={submitting}
        statusMessage={statusMessage}
        onSubmit={() => void submit()}
      />
      <pre data-testid="error-count">{Object.keys(errors).length}</pre>
    </div>
  )
}

describe('EstimationForm submit validation', () => {
  it('blocks submit when form is invalid', async () => {
    const user = userEvent.setup()
    const estimation = createEmptyEstimation('residential-buildings', 'Residential buildings', [
      { id: 'ecl', code: 'ECL', sectorId: 'residential-buildings' },
    ])

    render(
      <EstimationProvider initial={estimation}>
        <SubmitHarness />
      </EstimationProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Submit' }))
    expect(Number(screen.getByTestId('error-count').textContent)).toBeGreaterThan(0)
    expect(screen.getByRole('status')).toHaveTextContent(/validation errors/i)
  })
})
