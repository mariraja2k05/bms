import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { signup } from "../services/api";

export default function SignupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signup(form);
      navigate("/login", {
        replace: true,
        state: { notice: "Account created. Please sign in." },
      });
    } catch (err) {
      if (err.message?.includes("Failed to fetch")) {
        setError("Unable to reach backend API. Start FastAPI on port 8000 and try again.");
      } else {
        setError(err.message || "Signup failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create Account"
      subtitle="Join the platform and access full building intelligence"
      sideTitle="Build Ops for Next-Gen Facilities"
      sideText="Set up your account to access digital twin operations, AI insights, and predictive maintenance workflows."
    >
      <form onSubmit={onSubmit} className="space-y-3">
        <input
          className="input"
          name="full_name"
          value={form.full_name}
          onChange={onChange}
          placeholder="Full name"
          required
        />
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
          placeholder="Create password"
          minLength={6}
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
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <div
        className="mt-5 border-t pt-4 text-sm"
        style={{ borderColor: "rgba(0,245,255,0.1)", color: "#2e5568" }}
      >
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-medium transition-colors duration-150"
          style={{ color: "#00f5ff" }}
        >
          Sign in →
        </Link>
      </div>
    </AuthLayout>
  );
}
