import { render, screen } from '@testing-library/react';
import HomePage from './page';

const { mockUseAuth } = vi.hoisted(() => ({
  mockUseAuth: vi.fn(),
}));
const mockReplace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
}));

vi.mock('@/lib/contexts/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

describe('Home page', () => {
  beforeEach(() => {
    mockUseAuth.mockReset();
    mockReplace.mockReset();
    vi.useFakeTimers();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders the hero heading', () => {
    mockUseAuth.mockReturnValue({ user: null, loading: false });
    render(<HomePage />);

    expect(screen.getByText(/QuickDine/i)).toBeInTheDocument();
  });

  it('does not redirect while auth is still loading', () => {
    mockUseAuth.mockReturnValue({ user: null, loading: true });
    render(<HomePage />);

    vi.advanceTimersByTime(3000);

    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('redirects signed-out visitors to the intro screen first', () => {
    mockUseAuth.mockReturnValue({ user: null, loading: false });
    render(<HomePage />);

    vi.advanceTimersByTime(3000);

    expect(mockReplace).toHaveBeenCalledWith('/location-permission?next=%2Fsignup');
  });

  it('redirects restaurant users straight to the restaurant area once intro is seen', () => {
    mockUseAuth.mockReturnValue({ user: { role: 'restaurant' }, loading: false });
    localStorage.setItem('hasSeenLocationPermissionIntro', 'true');

    render(<HomePage />);
    vi.advanceTimersByTime(3000);

    expect(mockReplace).toHaveBeenCalledWith('/restaurant');
  });

  it('redirects customers to the dashboard once intro is seen', () => {
    mockUseAuth.mockReturnValue({ user: { role: 'customer' }, loading: false });
    localStorage.setItem('hasSeenLocationPermissionIntro', 'true');

    render(<HomePage />);
    vi.advanceTimersByTime(3000);

    expect(mockReplace).toHaveBeenCalledWith('/dashboard');
  });
});
