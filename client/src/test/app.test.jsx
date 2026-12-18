import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from '../components/ui/Toast.jsx';
import { AuthProvider } from '../features/auth/AuthContext.jsx';
import { ProtectedRoute } from '../components/ProtectedRoute.jsx';
import { LoginPage } from '../features/auth/LoginPage.jsx';
import { DashboardPage } from '../features/dashboard/DashboardPage.jsx';
import { CreateTripPage } from '../features/trips/CreateTripPage.jsx';
import { ExpenseModal } from '../features/expenses/ExpenseModal.jsx';
import { SettlementsTab } from '../features/settlements/SettlementsTab.jsx';
import { api } from '../lib/api.js';

vi.mock('../lib/api.js', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    api: {
      get: vi.fn(),
      post: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
      interceptors: {
        response: { use: vi.fn() }
      }
    },
    setUnauthorizedHandler: vi.fn()
  };
});

function renderWithProviders(ui, { route = '/' } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <ToastProvider>
        <AuthProvider>{ui}</AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

describe('RideLog Frontend Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('redirects unauthenticated user from protected route to /login', async () => {
    api.get.mockRejectedValueOnce(new Error('Unauthorized'));

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<div>Login Screen</div>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<div>Secret Dashboard</div>} />
        </Route>
      </Routes>,
      { route: '/dashboard' }
    );

    await waitFor(() => {
      expect(screen.getByText('Login Screen')).toBeInTheDocument();
    });
  });

  it('validates login form before calling API', async () => {
    api.get.mockRejectedValueOnce(new Error('Unauthorized'));
    const user = userEvent.setup();

    renderWithProviders(<LoginPage />);

    const submitBtn = await screen.findByRole('button', { name: /sign in/i });
    await user.click(submitBtn);

    expect(await screen.findByText('Email is required.')).toBeInTheDocument();
    expect(screen.getByText('Password is required.')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('renders dashboard empty state and error/retry state', async () => {
    let summaryAttempts = 0;
    api.get.mockImplementation((url) => {
      if (url === '/auth/me') {
        return Promise.resolve({
          data: { data: { user: { id: 'u1', name: 'Gaurav', email: 'g@example.com' } } }
        });
      }
      if (url === '/dashboard/summary') {
        summaryAttempts++;
        if (summaryAttempts === 1) {
          return Promise.reject(new Error('Network down'));
        }
        return Promise.resolve({
          data: {
            data: {
              plannedTrips: 0,
              ongoingTrips: 0,
              completedTrips: 0,
              activeTrips: 0,
              totalTrips: 0,
              totalSpendPaise: 0,
              recentTrips: []
            }
          }
        });
      }
      return Promise.reject(new Error('Unexpected URL'));
    });

    const user = userEvent.setup();
    renderWithProviders(<DashboardPage />);

    expect(await screen.findByText(/network down/i)).toBeInTheDocument();
    const retryBtn = screen.getByRole('button', { name: /try again/i });

    await user.click(retryBtn);
    expect(await screen.findByText('Your next trip starts here')).toBeInTheDocument();
  });

  it('ExpenseModal shows live split preview and validates required split participant', async () => {
    api.get.mockResolvedValueOnce({
      data: { data: { user: { id: 'u1', name: 'Gaurav', email: 'g@example.com' } } }
    });
    const user = userEvent.setup();
    const trip = {
      id: 't1',
      participants: [
        { id: 'p1', name: 'Gaurav' },
        { id: 'p2', name: 'Rahul' }
      ]
    };

    renderWithProviders(
      <ExpenseModal open={true} onClose={vi.fn()} trip={trip} onSaved={vi.fn()} />
    );

    const amountInput = await screen.findByLabelText(/amount/i);
    await user.type(amountInput, '1000');

    // Both selected -> ₹500.00 per person
    expect(await screen.findByText(/500\.00 per person/i)).toBeInTheDocument();

    // Uncheck both participants and submit -> validation error
    await user.click(screen.getByLabelText('Gaurav'));
    await user.click(screen.getByLabelText('Rahul'));
    await user.click(screen.getByRole('button', { name: /save expense/i }));

    expect(
      await screen.findByText('Select at least one participant to split with.')
    ).toBeInTheDocument();
  });

  it('SettlementsTab renders debtor/creditor transfers and balanced state', async () => {
    api.get.mockResolvedValueOnce({
      data: { data: { user: { id: 'u1', name: 'Gaurav', email: 'g@example.com' } } }
    });

    const summary = {
      participants: [
        { participantId: 'p1', name: 'Gaurav', paidPaise: 400000, sharePaise: 175000, netBalancePaise: 225000 },
        { participantId: 'p4', name: 'Aman', paidPaise: 0, sharePaise: 175000, netBalancePaise: -175000 }
      ]
    };
    const settlements = {
      isBalanced: false,
      transfers: [
        {
          fromParticipantId: 'p4',
          fromName: 'Aman',
          toParticipantId: 'p1',
          toName: 'Gaurav',
          amountPaise: 175000
        }
      ]
    };

    renderWithProviders(<SettlementsTab summary={summary} settlements={settlements} />);
    expect(await screen.findByText(/Suggested transfers/i)).toBeInTheDocument();
    expect(screen.getByText(/Gets back/i)).toBeInTheDocument();
    expect(screen.getByText(/Owes/i)).toBeInTheDocument();
  });

  it('renders populated dashboard with trips and validates CreateTripPage form', async () => {
    api.get.mockImplementation((url) => {
      if (url === '/auth/me') {
        return Promise.resolve({
          data: { data: { user: { id: 'u1', name: 'Gaurav', email: 'g@example.com' } } }
        });
      }
      if (url === '/dashboard/summary') {
        return Promise.resolve({
          data: {
            data: {
              plannedTrips: 1,
              ongoingTrips: 0,
              completedTrips: 0,
              activeTrips: 1,
              totalTrips: 1,
              totalSpendPaise: 700000,
              recentTrips: [
                {
                  id: 't1',
                  title: 'Konkan Road Trip',
                  destination: 'Ratnagiri',
                  startDate: '2027-01-15',
                  endDate: '2027-01-17',
                  status: 'planned',
                  participants: [{ id: 'p1', name: 'Gaurav' }],
                  totalSpendPaise: 700000
                }
              ]
            }
          }
        });
      }
      return Promise.reject(new Error('Unexpected URL'));
    });

    renderWithProviders(<DashboardPage />);
    expect(await screen.findByText('Konkan Road Trip')).toBeInTheDocument();
    expect(screen.getByText('Ratnagiri')).toBeInTheDocument();

    const user = userEvent.setup();
    renderWithProviders(<CreateTripPage />);
    await user.click(await screen.findByRole('button', { name: /create trip/i }));
    expect(await screen.findByText(/Title must be between 3 and 80 characters/i)).toBeInTheDocument();
    expect(screen.getByText(/Destination must be between 2 and 100 characters/i)).toBeInTheDocument();
  });
});
