
import { useState } from "react";
import {
  GraduationCap,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  Megaphone,
  CalendarDays,
  Users,
  BookOpen,
} from "lucide-react";

import { api } from "../Api";
import "./login.css";

function Login({ onLoginSuccess }) {
  const [isSignup, setIsSignup] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");

  const showMessage = (text, type = "error") => {
    setMessage(text);
    setMessageType(type);
  };

  
const handleSubmit = async (e) => {
  e.preventDefault();
  setMessage("");

  if (isSignup && !fullName.trim()) {
    showMessage("Please enter your full name.");
    return;
  }

  if (!email.trim() || !password) {
    showMessage("Email and password are required.");
    return;
  }

  if (isSignup && password.length < 6) {
    showMessage("Password must contain at least 6 characters.");
    return;
  }

  try {
    setLoading(true);

    if (isSignup) {
      const { data } = await api.post("/auth/register", {
        name: fullName.trim(),
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      });

      if (!data.token) {
        showMessage(
          data.message ||
            "Account created. Please check your email if confirmation is required.",
          "success"
        );

        setIsSignup(false);
        setPassword("");
        return;
      }

      localStorage.setItem("campusChartToken", data.token);

      if (!rememberMe) {
        sessionStorage.setItem("campusChartToken", data.token);
        localStorage.removeItem("campusChartToken");
      }

      const user = data.user || data.profile || data;

      onLoginSuccess(user);

      if (user.role === "admin") {
        window.location.href = "/admin";
      } else {
        window.location.href = "/";
      }

    } else {
      const { data } = await api.post("/auth/login", {
        email: email.trim(),
        password,
      });

      if (!data.token) {
        showMessage(
          data.message || "Login successful, but no access token was returned."
        );
        return;
      }

      localStorage.removeItem("campusChartToken");
      sessionStorage.removeItem("campusChartToken");

      if (rememberMe) {
        localStorage.setItem("campusChartToken", data.token);
      } else {
        sessionStorage.setItem("campusChartToken", data.token);
      }

      const user = data.user || data.profile || data;

      onLoginSuccess(user);

      if (user.role === "admin") {
        window.location.href = "/admin";
      } else {
        window.location.href = "/";
      }
    }

  } catch (error) {
    console.error("Authentication error:", error);

    showMessage(
      error.response?.data?.message ||
        error.response?.data?.error ||
        "Something went wrong. Please check your details and try again."
    );
  } finally {
    setLoading(false);
  }
};


  const handleGoogleLogin = () => {
    showMessage(
      "Google sign-in needs to be configured in your Supabase authentication settings."
    );
  };

  const handleForgotPassword = () => {
    showMessage(
      "Password recovery is not connected yet. Please contact the administrator."
    );
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        {/* LEFT CAMPUS PANEL */}

        <section className="auth-left">

          <div className="campus-brand">
            <GraduationCap size={72} strokeWidth={2.2} />

            <div>
              <h1>
                Campus <span>Chart</span>
              </h1>

              <p>Your Campus. Your Community. Your Chart.</p>
            </div>
          </div>

          <div className="campus-intro">
            <h2>
              Buy Smart.
              <br />
              Sell Easy.
              <br />
              Connect on Campus.
            </h2>

            <p>
              Campus Chart makes buying and selling easier for students.
               Discover great deals, find affordable items, 
               and connect directly with other students — all in one convenient marketplace.
            </p>
          </div>

          <div className="campus-features">

            <div className="campus-feature">
              <span><Megaphone size={23} /></span>
              <p>Discover Great Deals</p>
            </div>

            <div className="campus-feature">
              <span><CalendarDays size={23} /></span>
              <p>List Items for Sale</p>
            </div>

            <div className="campus-feature">
              <span><Users size={23} /></span>
              <p>Connect with Student Sellers</p>
            </div>

            <div className="campus-feature">
              <span><BookOpen size={23} /></span>
              <p>Find Affordable Student Essentials</p>
            </div>

          </div>

          <div className="left-bottom-shape"></div>

        </section>


        {/* RIGHT LOGIN PANEL */}

        <section className="auth-right">

          <div className="auth-switch">
            {isSignup ? (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setIsSignup(false);
                    setMessage("");
                  }}
                >
                  Log In
                </button>
              </>
            ) : (
              <>
                Don't have an account?{" "}
                <button className="btn-signup"
                  type="button"
                  onClick={() => {
                    setIsSignup(true);
                    setMessage("");
                  }}
                >
                  Sign Up
                </button>
              </>
            )}
          </div>


          <div className="auth-form-container">

            <div className="auth-heading">
              <h2>
                {isSignup ? "Create Account" : "Welcome Back"}
              </h2>

              <p>
                {isSignup
                  ? "Join your Campus Chart community today"
                  : "Log in to your Campus Chart account"}
              </p>
            </div>


            <form onSubmit={handleSubmit}>

              {isSignup && (
                <div className="form-group">
                  <label>Full Name</label>

                  <div className="auth-input">
                    <Users size={21} />

                    <input
                      type="text"
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                </div>
              )}


              <div className="form-group">
                <label>Email Address</label>

                <div className="auth-input">
                  <Mail size={22} />

                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                </div>
              </div>


              <div className="form-group">
                <label>Password</label>

                <div className="auth-input">
                  <LockKeyhole size={22} />

                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={
                      isSignup ? "new-password" : "current-password"
                    }
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? (
                      <Eye size={21} />
                    ) : (
                      <EyeOff size={21} />
                    )}
                  </button>
                </div>
              </div>


              {!isSignup && (
                <div className="auth-options">

                  <label className="remember-option">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />

                    <span>Remember me</span>
                  </label>

                  <button
                    type="button"
                    className="forgot-button"
                    onClick={handleForgotPassword}
                  >
                    Forgot password?
                  </button>

                </div>
              )}


              {message && (
                <div
                  className={`auth-message ${messageType}`}
                  role="alert"
                >
                  {message}
                </div>
              )}


              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                {loading
                  ? "Please wait..."
                  : isSignup
                  ? "Create Account"
                  : "Log In"}

                {!loading && <ArrowRight size={22} />}
              </button>

            </form>


            {!isSignup && (
              <>
                <div className="auth-divider">
                  <span></span>
                  <p>OR</p>
                  <span></span>
                </div>

                <button
                  type="button"
                  className="google-button"
                  onClick={handleGoogleLogin}
                >
                  <span className="google-icon">G</span>
                  Continue with Google
                </button>
              </>
            )}

          </div>

        </section>

      </div>
    </div>
  );
}

export default Login;
