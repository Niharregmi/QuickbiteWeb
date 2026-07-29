import { render, screen } from '@testing-library/react';
import { Logo } from './logo';

describe('Logo', () => {
  it('renders the wordmark by default', () => {
    render(<Logo />);

    expect(screen.getByText(/QuickBite/i)).toBeInTheDocument();
  });

  it('can hide the wordmark', () => {
    render(<Logo withWordmark={false} />);

    expect(screen.queryByText(/QuickBite/i)).not.toBeInTheDocument();
  });
});
