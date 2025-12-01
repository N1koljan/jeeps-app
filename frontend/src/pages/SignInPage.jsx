import { useState } from "react";
import { Link, useNavigate } from "react-router-dom"; // <-- useNavigate added here

// Removed all icon imports (MdEmail, MdLock, Lucide) to prevent dependency errors.
// All icons are now rendered using inline SVG.

// IMPORTANT: Define your backend URL (Using 127.0.0.1 for maximum stability)
const API_BASE_URL = "http://127.0.0.1:8080/api/auth";

// --- Inline SVG Icons ---

// SVG for Email/Mail Icon
const MailIcon = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.83 1.83 0 0 1-2.06 0L2 7" />
    </svg>
);

// SVG for Lock Icon
const LockIcon = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
);

// SVG for Check Circle Icon (Success)
const CheckCircleIcon = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><path d="M9 11l3 3L22 4" />
    </svg>
);

// SVG for Alert Triangle Icon (Error)
const AlertTriangleIcon = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12" y2="17" />
    </svg>
);
// ----------------------------


const SignInPage = () => {
    const navigate = useNavigate(); // <-- Initialize the navigation hook

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });
    const [loading, setLoading] = useState(false); 
    const [error, setError] = useState(null); 
    const [success, setSuccess] = useState(false); 

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccess(false);
        setLoading(true);

        const userData = {
            email: formData.email,
            password: formData.password,
        };

        try {
            const response = await fetch(`${API_BASE_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(userData),
            });

            const responseText = await response.text();

            if (response.ok) {
                setSuccess(true);
                setError(null);
                
                // --- SUCCESS REDIRECTION LOGIC ---
                // Wait briefly for the user to see the success message, then navigate.
                setTimeout(() => {
                    navigate('/dashboard'); // <-- Redirects to the dashboard route
                }, 1000); 
                
            } else {
                const errorMessage = responseText || "Login failed. Please verify your credentials.";
                setError(errorMessage);
            }
        } catch (err) {
            setError("Cannot connect to the server. Please check your connection or ensure the backend is running.");
            console.error("Network Error:", err);
        } finally {
            setLoading(false);
        }
    };

    const MessageIcon = success ? CheckCircleIcon : AlertTriangleIcon;
    
    // Inline SVG for the logo (since external images are unsupported)
    const JeepIcon = (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
            <rect x="3" y="10" width="18" height="10" rx="2" ry="2"/>
            <path d="M7 10v-3a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3"/>
            <circle cx="7" cy="17" r="2"/>
            <circle cx="17" cy="17" r="2"/>
        </svg>
    );

    return (
        <div className="auth-container min-h-screen flex items-center justify-center bg-gray-100 p-4 font-sans">
            <div className="auth-card w-full max-w-md bg-white p-8 shadow-2xl rounded-xl border border-gray-200">
                <div className="auth-header text-center mb-6">
                    <div className="logo flex justify-center items-center mb-2">
                        <span className="logo-icon text-4xl text-blue-500 mr-2">
                            {JeepIcon}
                        </span>
                        <span className="logo-text text-3xl font-extrabold text-gray-800">
                            Jee<span className="text-blue-600">PS</span>
                        </span>
                    </div>
                    <h1 className="text-2xl font-semibold text-gray-700">Welcome Back!</h1>
                    <p className="text-sm text-gray-500">Sign in to continue your journey</p>
                </div>

                {/* Display feedback messages */}
                {(loading || error || success) && (
                    <div className={`p-4 mb-4 rounded-lg flex items-center space-x-3 border-l-4 transition-opacity duration-300
                        ${success ? 'bg-green-100 text-green-700 border-green-300' : 
                          error ? 'bg-red-100 text-red-700 border-red-300' : 'bg-blue-100 text-blue-700 border-blue-300'}`}>
                        {loading ? (
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        ) : (
                            <MessageIcon className="w-5 h-5 flex-shrink-0" />
                        )}
                        <span className="font-medium text-sm">
                            {loading ? "Logging In..." : 
                             error ? `Error: ${error}` : 
                             "Login successful! Redirecting..."}
                        </span>
                    </div>
                )}
                
                <form onSubmit={handleSubmit} className="auth-form space-y-4">
                    
                    {/* Email Group */}
                    <div className="form-group">
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <div className="input-wrapper relative">
                            <MailIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                id="email"
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150"
                            />
                        </div>
                    </div>

                    {/* Password Group */}
                    <div className="form-group">
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                        <div className="input-wrapper relative">
                            <LockIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                id="password"
                                type="password"
                                name="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150"
                            />
                        </div>
                    </div>

                    <button type="submit" className="auth-button w-full bg-blue-600 text-white py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition duration-200 shadow-md disabled:bg-blue-400 disabled:cursor-not-allowed" disabled={loading}>
                        {loading ? "Logging In..." : "Sign In →"}
                    </button>

                    <div className="auth-links text-center text-sm pt-2">
                        <Link to="/forgot-password" className="forgot-link text-blue-600 hover:text-blue-800 font-medium transition duration-150">
                            Forgot Password?
                        </Link>
                    </div>

                    <div className="auth-footer text-center text-sm text-gray-600 pt-2">
                        Don't have an account?{" "}
                        <Link to="/signup" className="switch-link text-blue-600 hover:text-blue-800 font-medium transition duration-150">
                            Sign Up
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SignInPage;