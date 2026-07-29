import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './button';

describe('Button', () => {
  it('renders its label and handles clicks', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<Button onClick={handleClick}>Continue</Button>);

    await user.click(screen.getByRole('button', { name: /continue/i }));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
