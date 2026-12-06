import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Login() {
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { data } = await api.post(`/auth/${isSignup ? "signup" : "login"}`, { name, email, password });
      localStorage.setItem("mental-journal-token", data.token);
      localStorage.setItem("mental-journal-user", JSON.stringify(data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Could not connect to the server. Check that the backend is running.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="container min-vh-100 d-flex flex-column align-items-center justify-content-center px-3 pt-5 text-gray-800 login-page">
      <div className="w-100 rounded-4 bg-white bg-opacity-90 p-4 p-sm-5 shadow-lg login-card">
        <h1 className="mb-2 text-3xl font-bold text-pink-600">{isSignup ? "Create your account" : "Welcome back"}</h1>
        <p className="mb-6 text-gray-600">{isSignup ? "Start a private space for your reflections." : "Sign in to continue your journal."}</p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {isSignup && <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="rounded-lg border p-3" />}
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="rounded-lg border p-3" />
          <input required minLength={isSignup ? 8 : undefined} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="rounded-lg border p-3" />
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <button disabled={busy} className="rounded-lg bg-pink-600 py-3 font-semibold text-white hover:bg-pink-700 disabled:opacity-60">
            {busy ? "Please wait…" : isSignup ? "Create account" : "Sign in"}
          </button>
        </form>
        <p className="mt-5 text-sm text-gray-600">
          {isSignup ? "Already have an account? " : "New here? "}
          <button type="button" onClick={() => { setIsSignup(!isSignup); setError(""); }} className="font-semibold text-pink-600">
            {isSignup ? "Sign in" : "Create an account"}
          </button>
        </p>
        <Link to="/" className="mt-4 inline-block text-sm text-gray-500 hover:text-pink-600">Back to home</Link>
      </div>
    </section>
  );
}
