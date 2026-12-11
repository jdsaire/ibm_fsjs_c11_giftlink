import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import App from '../App';
import { AuthProvider } from '../context/AuthContext';

describe('GiftLink starter shell on Vite', () => {
  it('mounts Navbar and MainPage inside AuthProvider without runtime errors', () => {
    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: /giftlink/i })).toBeInTheDocument();
  });
});
