import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import CommissionReport from '../CommissionReport';

// Mock framer-motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }) => <div {...props}>{children}</div>
  },
  AnimatePresence: ({ children }) => <>{children}</>
}));

// Mock fetch
global.fetch = vi.fn();

describe('CommissionReport Component', () => {
  beforeEach(() => {
    // Mock localStorage
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: vi.fn(() => 'mock-token'),
        setItem: vi.fn(),
        removeItem: vi.fn(),
      },
      writable: true,
    });

    // Mock fetch responses
    fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        data: []
      })
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders commission report header', () => {
    render(<CommissionReport />);
    
    expect(screen.getByText('Commission Report')).toBeInTheDocument();
    expect(screen.getByText('Track and manage commission payments')).toBeInTheDocument();
  });

  it('renders view mode tabs', () => {
    render(<CommissionReport />);
    
    expect(screen.getByText('Commission List')).toBeInTheDocument();
    expect(screen.getByText('Analytics')).toBeInTheDocument();
    expect(screen.getByText('Charts')).toBeInTheDocument();
  });

  it('renders stats cards', () => {
    render(<CommissionReport />);
    
    expect(screen.getByText('Total Commissions')).toBeInTheDocument();
    expect(screen.getByText('Pending')).toBeInTheDocument();
    expect(screen.getByText('Collected')).toBeInTheDocument();
    expect(screen.getByText('Total Sales')).toBeInTheDocument();
    expect(screen.getByText('Avg Commission')).toBeInTheDocument();
  });

  it('renders export button', () => {
    render(<CommissionReport />);
    
    expect(screen.getByText('📊 Export Report')).toBeInTheDocument();
  });

  it('renders filter options', () => {
    render(<CommissionReport />);
    
    expect(screen.getByText('All Commissions')).toBeInTheDocument();
    expect(screen.getByText('Pending')).toBeInTheDocument();
    expect(screen.getByText('Collected')).toBeInTheDocument();
    expect(screen.getByText('Failed')).toBeInTheDocument();
  });

  it('renders search input', () => {
    render(<CommissionReport />);
    
    const searchInput = screen.getByPlaceholderText('Search by car, owner, or customer...');
    expect(searchInput).toBeInTheDocument();
  });

  it('renders date filter inputs', () => {
    render(<CommissionReport />);
    
    const dateInputs = screen.getAllByDisplayValue('');
    expect(dateInputs.length).toBeGreaterThan(0);
  });
});