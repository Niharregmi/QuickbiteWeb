import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from './input';

describe('Input', () => {
  it('renders and accepts typed input', async () => {
    const user = userEvent.setup();
    render(<Input aria-label="Email" placeholder="Email" />);

    const input = screen.getByLabelText(/email/i);
    await user.type(input, 'hello@example.com');

    expect(input).toHaveValue('hello@example.com');
  });
});
