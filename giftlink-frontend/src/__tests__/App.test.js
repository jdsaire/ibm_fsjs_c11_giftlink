import { MemoryRouter } from 'react-router-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider } from '../context/AuthContext';
import App from '../App';

const SAMPLE_GIFTS = [
  {
    id: '424',
    name: 'Dining Table',
    category: 'Kitchen',
    condition: 'New',
    age_years: 2.19,
    date_added: 1684195200,
    description: 'Solid wooden dining table for family meals.',
    image: '/images/dining-table.jpeg',
    comments: [],
  },
  {
    id: '426',
    name: 'Office Desk',
    category: 'Office',
    condition: 'Older',
    age_years: 2.47,
    date_added: 1681603200,
    description: 'Sturdy office desk with cable tray.',
    image: '/images/office-desk.jpeg',
    comments: [],
  },
];

function renderApp(initialEntries = ['/app']) {
  return render(
    <MemoryRouter
      initialEntries={initialEntries}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('GiftLink React S2 UI', () => {
  beforeEach(() => {
    sessionStorage.clear();
    globalThis.scrollTo = vi.fn();
    globalThis.fetch = vi.fn(async (url) => {
      if (String(url).endsWith('/api/gifts')) {
        return new Response(JSON.stringify(SAMPLE_GIFTS), { status: 200 });
      }
      if (String(url).endsWith('/api/gifts/424')) {
        return new Response(JSON.stringify(SAMPLE_GIFTS[0]), { status: 200 });
      }
      return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 });
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders MainPage hero, gift cards, and lab-colophon v1.0.0', async () => {
    renderApp(['/app']);
    expect(
      screen.getByRole('heading', { level: 1, name: /household items shared across neighbors/i })
    ).toBeInTheDocument();

    expect(await screen.findByText('Dining Table')).toBeInTheDocument();
    expect(screen.getByText('Office Desk')).toBeInTheDocument();
    expect(screen.getByText('2 gifts available')).toBeInTheDocument();

    const colophon = screen.getByLabelText('Lab attribution');
    expect(colophon).toHaveTextContent('JD·SAIRE AI LAB');
    expect(colophon).toHaveTextContent('v1.0.0');
    expect(screen.getByRole('link', { name: 'jdsaire.com' })).toHaveAttribute(
      'href',
      'https://jdsaire.com'
    );
  });

  it('shows an error alert when loading gifts fails', async () => {
    globalThis.fetch = vi.fn(async () => new Response('Server error', { status: 500 }));
    renderApp(['/app']);
    expect(await screen.findByRole('alert')).toHaveTextContent(/unable to load gifts/i);
  });

  it('shows Login and Register in Navbar when signed out', async () => {
    renderApp(['/app']);
    await screen.findByText('Dining Table');
    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Register' })).toBeInTheDocument();
  });

  it('shows Welcome greeting when signed in and clears session on Logout', async () => {
    sessionStorage.setItem('auth-token', 'demo-jwt');
    sessionStorage.setItem('name', 'Ada');
    sessionStorage.setItem('email', 'ada@example.com');

    renderApp(['/app']);
    await screen.findByText('Dining Table');
    expect(screen.getByRole('link', { name: 'Welcome, Ada' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Logout' }));
    expect(sessionStorage.getItem('auth-token')).toBeNull();
    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument();
  });

  it('filters gifts on SearchPage using Living Room taxonomy and Office/Older criteria (#8)', async () => {
    globalThis.fetch = vi.fn(async (url) => {
      if (String(url).includes('/api/search?')) {
        return new Response(JSON.stringify([SAMPLE_GIFTS[1]]), { status: 200 });
      }
      return new Response(JSON.stringify(SAMPLE_GIFTS), { status: 200 });
    });

    renderApp(['/app/search']);
    await screen.findByText('Dining Table');

    const categorySelect = screen.getByLabelText('Category');
    expect(screen.getByRole('option', { name: 'Living Room' })).toBeInTheDocument();

    await userEvent.selectOptions(categorySelect, 'Office');
    await userEvent.selectOptions(screen.getByLabelText('Condition'), 'Older');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/search?name=&age_years=6&category=Office&condition=Older')
      );
    });
    expect(screen.getByText('1 matching gift')).toBeInTheDocument();
    expect(screen.getByText('Office Desk')).toBeInTheDocument();
  });

  it('shows empty results message on SearchPage when nothing matches', async () => {
    globalThis.fetch = vi.fn(async (url) => {
      if (String(url).includes('/api/search?')) {
        return new Response(JSON.stringify([]), { status: 200 });
      }
      return new Response(JSON.stringify(SAMPLE_GIFTS), { status: 200 });
    });

    renderApp(['/app/search']);
    await screen.findByText('Dining Table');

    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(
      await screen.findByText('No products found. Please revise your filters.')
    ).toBeInTheDocument();
  });

  it('resets SearchPage filters and reloads all gifts', async () => {
    renderApp(['/app/search']);
    await screen.findByText('Dining Table');

    await userEvent.selectOptions(screen.getByLabelText('Category'), 'Office');
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByLabelText('Category')).toHaveValue('');
  });

  it('enforces minimum 8-character password on RegisterPage (#19)', async () => {
    renderApp(['/app/register']);

    await userEvent.type(screen.getByLabelText('First Name'), 'Ada');
    await userEvent.type(screen.getByLabelText('Last Name'), 'Lovelace');
    await userEvent.type(screen.getByLabelText('Email'), 'ada@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'short');
    await userEvent.click(screen.getByRole('button', { name: 'Register' }));

    expect(screen.getByRole('alert')).toHaveTextContent(/at least 8 characters/i);
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it('registers a user, stores token, and navigates to /app (#6)', async () => {
    globalThis.fetch = vi.fn(async (url) => {
      if (String(url).endsWith('/api/auth/register')) {
        return new Response(
          JSON.stringify({ authtoken: 'jwt-new', email: 'ada@example.com' }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify(SAMPLE_GIFTS), { status: 200 });
    });

    renderApp(['/app/register']);

    await userEvent.type(screen.getByLabelText('First Name'), 'Ada');
    await userEvent.type(screen.getByLabelText('Last Name'), 'Lovelace');
    await userEvent.type(screen.getByLabelText('Email'), 'ada@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'analytical-engine');
    await userEvent.click(screen.getByRole('button', { name: 'Register' }));

    expect(await screen.findByText('Welcome, Ada')).toBeInTheDocument();
    expect(sessionStorage.getItem('auth-token')).toBe('jwt-new');
  });

  it('displays duplicate email error returned by register API', async () => {
    globalThis.fetch = vi.fn(async () =>
      new Response(JSON.stringify({ error: 'Email id already exists' }), { status: 400 })
    );

    renderApp(['/app/register']);
    await userEvent.type(screen.getByLabelText('First Name'), 'Ada');
    await userEvent.type(screen.getByLabelText('Last Name'), 'Lovelace');
    await userEvent.type(screen.getByLabelText('Email'), 'ada@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'analytical-engine');
    await userEvent.click(screen.getByRole('button', { name: 'Register' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email id already exists');
  });

  it('logs in with LoginPage and sends Authorization + content-type headers (#6)', async () => {
    globalThis.fetch = vi.fn(async (url) => {
      if (String(url).endsWith('/api/auth/login')) {
        return new Response(
          JSON.stringify({
            authtoken: 'jwt-login',
            userName: 'Ada',
            userEmail: 'ada@example.com',
          }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify(SAMPLE_GIFTS), { status: 200 });
    });

    renderApp(['/app/login']);
    await userEvent.type(screen.getByLabelText('Email'), 'ada@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'analytical-engine');
    await userEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByText('Welcome, Ada')).toBeInTheDocument();
    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/auth/login'),
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'content-type': 'application/json',
          Authorization: '',
        }),
      })
    );
  });

  it('displays 401 message on LoginPage for bad credentials', async () => {
    globalThis.fetch = vi.fn(async () =>
      new Response(JSON.stringify({ error: 'Invalid email or password' }), { status: 401 })
    );

    renderApp(['/app/login']);
    await userEvent.type(screen.getByLabelText('Email'), 'ada@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'wrong-pass');
    await userEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });

  it('redirects unauthenticated visitors from DetailsPage to LoginPage (#7)', async () => {
    renderApp(['/app/product/424']);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Sign In to GiftLink' })
    ).toBeInTheDocument();
  });

  it('renders DetailsPage attributes and posts authenticated comments (#7, #9)', async () => {
    sessionStorage.setItem('auth-token', 'jwt-valid');
    sessionStorage.setItem('name', 'Ada');
    sessionStorage.setItem('email', 'ada@example.com');

    globalThis.fetch = vi.fn(async (url, opts) => {
      if (String(url).endsWith('/api/gifts/424/comments') && opts?.method === 'POST') {
        return new Response(
          JSON.stringify({
            id: 'c1',
            author: 'Ada Lovelace',
            comment: 'Can I collect this tomorrow?',
            createdAt: '2026-12-10T18:00:00.000Z',
          }),
          { status: 201 }
        );
      }
      return new Response(JSON.stringify(SAMPLE_GIFTS[0]), { status: 200 });
    });

    renderApp(['/app/product/424']);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Dining Table' })
    ).toBeInTheDocument();
    expect(screen.getByText('2.19')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Add a comment'), 'Can I collect this tomorrow?');
    await userEvent.click(screen.getByRole('button', { name: 'Post Comment' }));

    expect(await screen.findByText('Can I collect this tomorrow?')).toBeInTheDocument();
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
  });

  it('redirects DetailsPage to LoginPage on 401 token expiry and shows 404 state', async () => {
    sessionStorage.setItem('auth-token', 'expired-token');
    sessionStorage.setItem('name', 'Ada');

    globalThis.fetch = vi.fn(async (url, opts) => {
      if (String(url).endsWith('/api/gifts/424/comments') && opts?.method === 'POST') {
        return new Response(JSON.stringify({ error: 'Invalid or expired token' }), {
          status: 401,
        });
      }
      if (String(url).endsWith('/api/gifts/999')) {
        return new Response('Gift not found', { status: 404 });
      }
      return new Response(JSON.stringify(SAMPLE_GIFTS[0]), { status: 200 });
    });

    const firstRender = renderApp(['/app/product/424']);
    await screen.findByRole('heading', { level: 1, name: 'Dining Table' });
    await userEvent.type(screen.getByLabelText('Add a comment'), 'Checking expiry');
    await userEvent.click(screen.getByRole('button', { name: 'Post Comment' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Sign In to GiftLink' })
    ).toBeInTheDocument();
    expect(sessionStorage.getItem('auth-token')).toBeNull();
    firstRender.unmount();

    sessionStorage.setItem('auth-token', 'jwt-valid');
    renderApp(['/app/product/999']);
    expect(await screen.findByText('Gift not found')).toBeInTheDocument();
  });

  it('updates user name on Profile using PUT /api/auth/update with Bearer token (#6)', async () => {
    sessionStorage.setItem('auth-token', 'jwt-valid');
    sessionStorage.setItem('name', 'Ada');
    sessionStorage.setItem('email', 'ada@example.com');

    globalThis.fetch = vi.fn(async (url, opts) => {
      if (String(url).endsWith('/api/auth/update') && opts?.method === 'PUT') {
        return new Response(JSON.stringify({ authtoken: 'jwt-refreshed' }), { status: 200 });
      }
      return new Response(JSON.stringify(SAMPLE_GIFTS), { status: 200 });
    });

    renderApp(['/app/profile']);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Hi, Ada' })
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
    const nameInput = screen.getByLabelText('Name');
    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, 'Augusta');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Name Changed Successfully!')).toBeInTheDocument();
    expect(sessionStorage.getItem('name')).toBe('Augusta');
    expect(sessionStorage.getItem('auth-token')).toBe('jwt-refreshed');
  });
});
