"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (!email || !password) {
      alert("Please enter both email and password");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      alert(error.message);
      setNote("");
    } else {
      // Fetch user role from profile table
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();
      if (profileError || !profile) {
        // If no profile, insert with selected role
        const { error: insertError } = await supabase
          .from("profiles")
          .insert([{ id: data.user.id, role }]);
        if (insertError) {
          alert("Could not set user role");
          setNote("");
          setLoading(false);
          return;
        }
        // Use the selected role since we just inserted it
        const userRole = role;
        setNote("");
        if (userRole === "teacher") {
          router.push("/teacher-dashboard");
        } else {
          router.push("/dashboard");
        }
      } else {
        setNote("");
        if (profile.role === "teacher") {
          router.push("/teacher-dashboard");
        } else {
          router.push("/dashboard");
        }
      }
    }
    setLoading(false);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (!email || !password) {
      alert("Please enter both email and password");
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      alert(error.message);
      setNote("");
    } else {
      // Do NOT insert role here; will be handled on first login
      setNote("Signup successful! Please check your email for confirmation.");
    }
    setLoading(false);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <div className="flex flex-col items-center w-full">
        <form
          onSubmit={handleLogin}
          className="bg-gray-900 p-8 rounded-xl shadow-2xl w-80 space-y-5 border border-gray-800"
        >
          <h2 className="text-2xl font-bold text-white text-center mb-2">
            Login
          </h2>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 bg-gray-800 text-white border border-gray-700 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 bg-gray-800 text-white border border-gray-700 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full px-3 py-2 bg-gray-800 text-white border border-gray-700 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
          </select>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded font-semibold transition-colors duration-200 disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
          <button
            type="button"
            onClick={handleSignup}
            disabled={loading}
            className="w-full bg-gray-700 hover:bg-gray-800 text-white py-2 rounded font-semibold transition-colors duration-200 disabled:opacity-60"
          >
            {loading ? "Signing up..." : "Sign Up"}
          </button>
        </form>
        {note && (
          <div className="mt-6 w-80 bg-green-700/90 text-white text-center px-4 py-3 rounded-lg shadow-lg border border-green-500 animate-fade-in">
            {note}
          </div>
        )}
      </div>
    </div>
  );
}
