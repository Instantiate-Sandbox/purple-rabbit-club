import { render, screen } from '@testing-library/react';
import Footer from './Footer';

test('footer link and tagline', () => {
  render(<Footer />);
  const a = screen.getByRole('link', { name: 'An Instantiate app' });
  expect(a).toHaveAttribute('href', 'https://instantiate.com.au/apps');
  expect(a.getAttribute('rel')).toContain('noopener');
  expect(a.getAttribute('rel')).toContain('noreferrer');
  expect(screen.getByText(/Want an app built\? Get in touch\./)).toBeInTheDocument();
});
