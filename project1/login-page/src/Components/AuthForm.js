import React, { useEffect, useState, useRef } from "react";
import "../Components/AuthForm.css";
import bg from "../assets/OIP.jpg";

/**
 * Lightweight demo auth:
 * - register/login stored in localStorage under "demo_users" (NOT for production)
 * - Google Sign-In via Google Identity Services (GSI). Uses window.GOOGLE_CLIENT_ID from public/index.html
 */

function decodeJwtResponse(token) {
  try {
    const payload = token.split(".")[1];
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(base64);
    try {
      return JSON.parse(json);
    } catch {
      const decoded = decodeURIComponent(
        Array.from(json)
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      return JSON.parse(decoded);
    }
  } catch (e) {
    return null;
  }
}

const storageKey = "demo_users";
const currentUserKey = "demo_current_user";

function loadUsers() {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}
function saveUsers(users) {
  localStorage.setItem(storageKey, JSON.stringify(users));
}
function setCurrentUser(user) {
  localStorage.setItem(currentUserKey, JSON.stringify(user));
}
function getCurrentUser() {
  try {
    const raw = localStorage.getItem(currentUserKey);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
function clearCurrentUser() {
  localStorage.removeItem(currentUserKey);
}

export default function AuthForm() {
  const [mode, setMode] = useState("login"); // "login" or "register"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [user, setUser] = useState(getCurrentUser());
  const googleButtonRef = useRef(null);

  // Inline container style using imported image
  const containerStyle = {
    backgroundImage: `linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0.35)), url(${bg})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    minHeight: "100vh",
  };

  useEffect(() => {
    const initGsi = () => {
      const clientId = window.GOOGLE_CLIENT_ID || "";
      if (!clientId || !window.google || !window.google.accounts || !googleButtonRef.current) return;

      const handleCredentialResponse = (response) => {
        const decoded = decodeJwtResponse(response.credential);
        if (decoded && decoded.email) {
          const gUser = {
            provider: "google",
            email: decoded.email,
            name: decoded.name || decoded.given_name || decoded.email,
            picture: decoded.picture || "",
            sub: decoded.sub || "",
          };
          setUser(gUser);
          setCurrentUser(gUser);
          setMessage(`Signed in as ${gUser.email} (Google)`);
        } else {
          setMessage("Could not decode Google token.");
        }
      };

      try {
        // eslint-disable-next-line no-undef
        google.accounts.id.initialize({
          client_id: clientId,
          callback: handleCredentialResponse,
        });

        googleButtonRef.current.innerHTML = "";
        // eslint-disable-next-line no-undef
        google.accounts.id.renderButton(googleButtonRef.current, {
          theme: "outline",
          size: "large",
          width: "240",
        });
      } catch (e) {
        // ignore init errors
      }
    };

    if (window.google && window.google.accounts) {
      initGsi();
    } else {
      const t = setInterval(() => {
        if (window.google && window.google.accounts) {
          clearInterval(t);
          initGsi();
        }
      }, 250);
      return () => clearInterval(t);
    }
  }, [user]);

  const handleRegister = (e) => {
    e.preventDefault();
    setMessage("");
    const u = loadUsers();
    const key = email.trim().toLowerCase();
    if (!key) return setMessage("Please enter an email.");
    if (password.length < 6) return setMessage("Password should be at least 6 characters.");
    if (u[key]) return setMessage("This email is already registered. Please login.");

    // Demo only: store plain text password (do NOT do this in production)
    u[key] = { email: key, password };
    saveUsers(u);
    setMessage("Registered! You can now login.");
    setMode("login");
    setEmail("");
    setPassword("");
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setMessage("");
    const u = loadUsers();
    const key = email.trim().toLowerCase();
    if (!u[key]) return setMessage("No user found. Please register first.");
    if (u[key].password !== password) return setMessage("Invalid password.");
    const logged = { provider: "local", email: key };
    setUser(logged);
    setCurrentUser(logged);
    setMessage(`Logged in as ${key}`);
    setEmail("");
    setPassword("");
  };

  const handleSignOut = () => {
    setUser(null);
    clearCurrentUser();
    setMessage("Signed out.");
    try {
      if (window.google && window.google.accounts && window.google.accounts.id) {
        window.google.accounts.id.disableAutoSelect && window.google.accounts.id.disableAutoSelect();
      }
    } catch {}
  };

  return (
    <div className="auth-container" style={containerStyle}>
      <div className="auth-card">
        {user ? (
          <div className="signed-in">
            <div className="profile">
              {user.picture ? (
                <img src={user.picture} alt="avatar" className="avatar" />
              ) : (
                <div className="avatar placeholder">{user.email?.charAt(0).toUpperCase()}</div>
              )}
              <div>
                <div className="name">{user.name || user.email}</div>
                <div className="email">{user.email}</div>
                <div className="provider">Signed in with {user.provider}</div>
              </div>
            </div>
            <div className="actions">
              <button className="btn" onClick={handleSignOut}>Sign out</button>
            </div>
          </div>
        ) : (
          <>
            <h2>{mode === "register" ? "Register" : "Login"}</h2>
            <form className="auth-form" onSubmit={mode === "register" ? handleRegister : handleLogin}>
              <label>
                Email
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
              </label>
              <button type="submit" className="btn primary">
                {mode === "register" ? "Register" : "Login"}
              </button>
            </form>

            <div className="divider">or</div>

            <div className="google-wrapper">
              <div ref={googleButtonRef} id="g_id_button"></div>
            </div>

            <p className="toggle">
              {mode === "register" ? "Already registered?" : "Not registered?"}{" "}
              <button
                className="link-btn"
                onClick={() => {
                  setMode(mode === "register" ? "login" : "register");
                  setMessage("");
                }}
              >
                {mode === "register" ? "Login" : "Register"}
              </button>
            </p>
          </>
        )}

        {message && <div className="message">{message}</div>}
      </div>
    </div>
  );
}