import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { login } from "../services/api";
import { setToken } from "../services/auth";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const notice = location.state?.notice || "";

  const onChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload = await login({ email: form.email, password: form.password });
      setToken(payload.access_token);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      if (err.message?.includes("Failed to fetch")) {
        setError("Unable to reach backend API. Start FastAPI on port 8000 and try again.");
      } else {
        setError(err.message || "Login failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Sign In"
      subtitle="Access the command center with your credentials"
      sideTitle="Smart Building Intelligence Platform"
      sideText="Monitor systems, predict failures, and optimize energy with a next-generation operations dashboard."
    >
      <form onSubmit={onSubmit} className="space-y-3">
        {/* Demo hint */}
        <div
          className="rounded-xl px-3.5 py-2.5 text-xs"
          style={{
            border: "1px solid rgba(0,245,255,0.14)",
            background: "rgba(0,245,255,0.03)",
            color: "#2e5568",
          }}
        >
          Demo: <span style={{ color: "#4a8aaa" }}>admin@smartbms.ai</span>
          {" / "}
          <span style={{ color: "#4a8aaa" }}>admin123</span>
        </div>

        {notice && (
          <div
            className="rounded-xl px-3.5 py-2.5 text-sm"
            style={{
              border: "1px solid rgba(16,185,129,0.28)",
              background: "rgba(16,185,129,0.06)",
              color: "#6ee7b7",
            }}
          >
            {notice}
          </div>
        )}

        <input
          className="input"
          name="email"
          type="email"
          value={form.email}
          onChange={onChange}
          placeholder="Email address"
          required
        />
        <input
          className="input"
          name="password"
          type="password"
          value={form.password}
          onChange={onChange}
          placeholder="Password"
          required
        />

        {error && (
          <div
            className="rounded-xl px-3.5 py-2.5 text-sm"
            style={{
              border: "1px solid rgba(239,68,68,0.28)",
              background: "rgba(239,68,68,0.06)",
              color: "#fca5a5",
            }}
          >
            {error}
          </div>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
          {loading ? "Authenticating..." : "Sign In"}
        </button>
      </form>

      <div
        className="mt-5 border-t pt-4 text-sm"
        style={{ borderColor: "rgba(0,245,255,0.1)", color: "#2e5568" }}
      >
        No account?{" "}
        <Link
          to="/signup"
          className="font-medium transition-colors duration-150"
          style={{ color: "#00f5ff" }}
        >
          Create one →
        </Link>
      </div>
    </AuthLayout>
  );
}
