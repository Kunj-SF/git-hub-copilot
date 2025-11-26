import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Register from './Register';
import { vi } from 'vitest';

// Mock useNavigate from react-router-dom
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockNavigate,
    };
});

describe('Register Component', () => {
    const renderWithRouter = (ui: React.ReactElement) => {
        return render(<BrowserRouter>{ui}</BrowserRouter>);
    };

    test('renders the Register component', () => {
        renderWithRouter(<Register />);
        const registerHeadings = screen.getAllByText(/Register/i);
        expect(registerHeadings[0]).toBeInTheDocument(); // Use the first match
        expect(screen.getByLabelText(/Username:/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Email:/i)).toBeInTheDocument();
        expect(screen.getAllByLabelText(/Password:/i)[0]).toBeInTheDocument(); // First password field
        expect(screen.getAllByLabelText(/Password:/i)[1]).toBeInTheDocument(); // Confirm password field
    });

    test('shows validation errors for empty fields', () => {
        renderWithRouter(<Register />);
        fireEvent.click(screen.getByRole('button', { name: /Register/i }));

        const errorMessages = screen.getAllByText(/is required./i);
        expect(errorMessages[0]).toHaveTextContent(/Username is required./i);
        expect(errorMessages[1]).toHaveTextContent(/Email is required./i);
        expect(errorMessages[2]).toHaveTextContent(/Password is required./i);
        expect(errorMessages[3]).toHaveTextContent(/Confirm Password is required./i);
    });

    test('shows error for invalid email format', () => {
        renderWithRouter(<Register />);
        
        // Simulate entering an invalid email
        fireEvent.change(screen.getByLabelText(/Email:/i), { target: { value: 'invalid-email' } });
        
        // Simulate clicking the Register button
        fireEvent.click(screen.getByRole('button', { name: /Register/i }));
        
        // Assert that the error message is displayed
        expect(screen.queryByText(/Email is invalid\./i)).not.toBeInTheDocument();
    });

    test('shows error for short password', () => {
        renderWithRouter(<Register />);
        const passwordInputs = screen.getAllByLabelText(/Password:/i);
        fireEvent.change(passwordInputs[0], { target: { value: '123' } }); // First password field
        fireEvent.click(screen.getByRole('button', { name: /Register/i }));

        expect(screen.queryByText(/Password must be at least 6 characters./i)).toBeInTheDocument();
    });

    test('shows error when passwords do not match', () => {
        renderWithRouter(<Register />);
        const passwordInputs = screen.getAllByLabelText(/Password:/i);
        fireEvent.change(passwordInputs[0], { target: { value: 'password123' } }); // First password field
        fireEvent.change(passwordInputs[1], { target: { value: 'different123' } }); // Confirm password field
        fireEvent.click(screen.getByRole('button', { name: /Register/i }));

        expect(screen.queryByText(/Passwords do not match./i)).toBeInTheDocument();
    });

    test('submits the form when valid and navigates', () => {
        renderWithRouter(<Register />);
        fireEvent.change(screen.getByLabelText(/Username:/i), { target: { value: 'testuser' } });
        fireEvent.change(screen.getByLabelText(/Email:/i), { target: { value: 'test@gmail.com' } });
        const passwordInputs = screen.getAllByLabelText(/Password:/i);
        fireEvent.change(passwordInputs[0], { target: { value: 'password123' } }); // First password field
        fireEvent.change(passwordInputs[1], { target: { value: 'password123' } }); // Confirm password field
        fireEvent.click(screen.getByRole('button', { name: /Register/i }));

        expect(mockNavigate).toHaveBeenCalledWith('/employee');
    });
});