import { render, screen } from '@testing-library/react';
import { Checkbox } from './checkbox';

describe('Checkbox', () => {
  it('applies the provided className and renders as a checkbox input', () => {
    render(<Checkbox aria-label="Accept terms" className="custom-class" />);

    const checkbox = screen.getByLabelText(/accept terms/i);

    expect(checkbox).toBeInTheDocument();
    expect(checkbox).toHaveClass('custom-class');
    expect(checkbox).toHaveAttribute('type', 'checkbox');
  });
});
