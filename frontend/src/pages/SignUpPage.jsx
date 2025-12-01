import { useState } from "react";
import { Link } from "react-router-dom";
// Using Md icons as requested in the new file, assuming they are available.
// If compilation fails, we would revert to Lucide.
import { MdEmail, MdLock, MdPerson } from "react-icons/md";
// Adding icons for success/error messages
import { MdCheckCircle, MdError } from "react-icons/md"; 

import "./AuthPages.css";

// IMPORTANT: Define your backend URL
const API_BASE_URL = "http://localhost:8080/api/auth";

const SignUpPage = () => {
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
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

        // Basic validation
        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match!");
            return;
        }

        // 1. Prepare data for the backend (must include username, email, and password)
        const userData = {
            username: formData.username,
            email: formData.email, // <-- CRITICAL: Must be included for the backend UserService
            password: formData.password,
        };

        setLoading(true);

        // 2. Make the API call to your Spring Boot Backend
        try {
            const response = await fetch(`${API_BASE_URL}/signup`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(userData),
            });

            if (response.ok) {
                // HTTP Status 201 (Created)
                setSuccess(true);
                // Optional: Clear the form or redirect the user to the login page
                setFormData({ username: "", email: "", password: "", confirmPassword: "" });
            } else {
                // Handle application-level errors (e.g., username already exists)
                const errorText = await response.text();
                setError(errorText || "Registration failed. Please try again.");
            }
        } catch (err) {
            // Handle network errors (e.g., server is down, CORS issue)
            setError("Cannot connect to the server. Please check your connection.");
            console.error("Network Error:", err);
        } finally {
            setLoading(false);
        }
    };

    // Determine which MD icon to use for the message box
    const MessageIcon = success ? MdCheckCircle : MdError;

    return (
        <div className="auth-container min-h-screen flex items-center justify-center bg-gray-100 p-4">
            <div className="auth-card w-full max-w-md bg-white p-8 shadow-2xl rounded-xl border border-gray-200">
                <div className="auth-header text-center mb-6">
                    <div className="logo flex justify-center items-center mb-2">
                        <span className="logo-icon text-4xl text-blue-500 mr-2">🚙</span>
                        <span className="logo-text text-3xl font-extrabold text-gray-800">
                            Jee<span className="text-blue-600">PS</span>
                        </span>
                    </div>
                    <h1 className="text-2xl font-semibold text-gray-700">Join JeePS</h1>
                    <p className="text-sm text-gray-500">Start your commute journey today</p>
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
                            {loading ? "Creating account..." : 
                             error ? `Error: ${error}` : 
                             "Success! Account created. Please sign in."}
                        </span>
                    </div>
                )}
                
                <form onSubmit={handleSubmit} className="auth-form space-y-4">
                    
                    {/* Username Group */}
                    <div className="form-group">
                        <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                        <div className="input-wrapper relative">
                            <MdPerson className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                id="username"
                                type="text"
                                name="username"
                                placeholder="Enter your username"
                                value={formData.username}
                                onChange={handleChange}
                                required
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150"
                            />
                        </div>
                    </div>
                    
                    {/* Email Group */}
                    <div className="form-group">
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <div className="input-wrapper relative">
                            <MdEmail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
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
                            <MdLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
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

                    {/* Confirm Password Group */}
                    <div className="form-group">
                        <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                        <div className="input-wrapper relative">
                            <MdLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                id="confirmPassword"
                                type="password"
                                name="confirmPassword"
                                placeholder="Confirm your password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150"
                            />
                        </div>
                    </div>

                    <button type="submit" className="auth-button w-full bg-blue-600 text-white py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition duration-200 shadow-md disabled:bg-blue-400 disabled:cursor-not-allowed" disabled={loading}>
                        {loading ? "Registering..." : "Create Account →"}
                    </button>

                    <div className="auth-footer text-center text-sm text-gray-600 pt-2">
                        Already have an account?{" "}
                        <Link to="/signin" className="switch-link text-blue-600 hover:text-blue-800 font-medium transition duration-150">
                            Sign In
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SignUpPage;