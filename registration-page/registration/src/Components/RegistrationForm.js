import React, { useState } from "react";
import "./RegistrationForm.css";

export default function RegistrationForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [role, setRole] = useState("");
  const [wallet, setWallet] = useState("");
  const [location, setLocation] = useState("");
  const [errors, setErrors] = useState({});

  const validate = () => {
    const next = {};

    if (!name.trim()) next.name = "Name is required.";
    if (!email.trim()) {
      next.email = "Email is required.";
    } else {
      const emailRegex = /^\S+@\S+\.\S+$/;
      if (!emailRegex.test(email)) next.email = "Please enter a valid email address.";
    }

    // Mobile: required and simple phone validation (digits, spaces, dashes, optional leading +)
    if (!mobile.trim()) {
      next.mobile = "Mobile number is required.";
    } else {
      const phoneRegex = /^[+\d][\d\s\-]{6,20}$/;
      if (!phoneRegex.test(mobile.trim())) {
        next.mobile = "Please enter a valid mobile number (digits, spaces, dashes allowed).";
      }
    }

    if (!role) next.role = "Please select a role.";
    if (!wallet.trim()) next.wallet = "Metamask wallet address is required.";
    if (!location.trim()) next.location = "Location is required.";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    console.log("Registration submitted:", {
      name: name.trim(),
      email: email.trim(),
      mobile: mobile.trim(),
      role,
      metamaskWalletAddress: wallet.trim(),
      location: location.trim(),
    });

    // Clear form (optional)
    setName("");
    setEmail("");
    setMobile("");
    setRole("");
    setWallet("");
    setLocation("");
    setErrors({});
  };

  return (
    <div className="regform-page">
      <form className="regform-card" onSubmit={handleSubmit} noValidate>
        <h2 className="regform-title">Register</h2>

        <label className="regform-label" htmlFor="name">Name</label>
        <input
          id="name"
          className={`regform-input ${errors.name ? "invalid" : ""}`}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full name"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "name-error" : undefined}
        />
        {errors.name && <div id="name-error" className="regform-error">{errors.name}</div>}

        <label className="regform-label" htmlFor="email">Email</label>
        <input
          id="email"
          className={`regform-input ${errors.email ? "invalid" : ""}`}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "email-error" : undefined}
        />
        {errors.email && <div id="email-error" className="regform-error">{errors.email}</div>}

        <label className="regform-label" htmlFor="mobile">Mobile Number</label>
        <input
          id="mobile"
          className={`regform-input ${errors.mobile ? "invalid" : ""}`}
          type="tel"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
          placeholder="+1 555-555-5555"
          aria-invalid={!!errors.mobile}
          aria-describedby={errors.mobile ? "mobile-error" : undefined}
        />
        {errors.mobile && <div id="mobile-error" className="regform-error">{errors.mobile}</div>}

        <label className="regform-label" htmlFor="role">Role</label>
        <select
          id="role"
          className={`regform-input ${errors.role ? "invalid" : ""}`}
          value={role}
          onChange={(e) => setRole(e.target.value)}
          aria-invalid={!!errors.role}
          aria-describedby={errors.role ? "role-error" : undefined}
        >
          <option value="">Select role</option>
          <option value="Producer">Producer</option>
          <option value="Consumer">Consumer</option>
        </select>
        {errors.role && <div id="role-error" className="regform-error">{errors.role}</div>}

        <label className="regform-label" htmlFor="wallet">Metamask Wallet Address</label>
        <input
          id="wallet"
          className={`regform-input ${errors.wallet ? "invalid" : ""}`}
          type="text"
          value={wallet}
          onChange={(e) => setWallet(e.target.value)}
          placeholder="0x1234... (your Metamask address)"
          aria-invalid={!!errors.wallet}
          aria-describedby={errors.wallet ? "wallet-error" : undefined}
        />
        {errors.wallet && <div id="wallet-error" className="regform-error">{errors.wallet}</div>}

        <label className="regform-label" htmlFor="location">Location (where the energy was generated)</label>
        <input
          id="location"
          className={`regform-input ${errors.location ? "invalid" : ""}`}
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="City, site or plant name"
          aria-invalid={!!errors.location}
          aria-describedby={errors.location ? "location-error" : undefined}
        />
        {errors.location && <div id="location-error" className="regform-error">{errors.location}</div>}

        <button type="submit" className="regform-button">Register</button>
      </form>
    </div>
  );
}