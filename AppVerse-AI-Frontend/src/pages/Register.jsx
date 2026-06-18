import { useForm } from "react-hook-form";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Register() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const navigate = useNavigate();
  const [apiError, setApiError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const onSubmit = async (data) => {
    setApiError("");
    setSuccessMsg("");
    
    try {
      await api.post("/auth/register", {
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role
      });

      setSuccessMsg("Account created successfully! Redirecting...");
      
      setTimeout(() => {
        navigate("/login");
      }, 2000);

    } catch (err) {
      setApiError("Failed to create account. That email might already be in use.");
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden transition-colors duration-300">
      
      {/* Ambient Background Glows */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-pink-400/20 dark:bg-pink-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-indigo-400/20 dark:bg-indigo-600/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-md w-full relative z-10">
        
        {/* Glassmorphism Card */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-8 sm:p-10 rounded-3xl shadow-2xl shadow-indigo-900/5 border border-white dark:border-slate-800 transition-colors duration-300">
          
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-pink-500 dark:from-indigo-400 dark:to-pink-400 mb-2 tracking-tight">
              Join AppVerse
            </h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">
              Create your account to start exploring
            </p>
          </div>
          
          {apiError && (
            <div className="bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 p-4 rounded-xl text-sm mb-6 border border-rose-100 dark:border-rose-800/50 font-medium text-center">
              {apiError}
            </div>
          )}
          
          {successMsg && (
            <div className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 p-4 rounded-xl text-sm mb-6 border border-emerald-100 dark:border-emerald-800/50 font-bold text-center flex justify-center items-center gap-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Full Name</label>
              <input
                type="text"
                {...register("name", { required: "Name is required" })}
                className={`w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-950 border rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-500/20 dark:focus:ring-indigo-500/40 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition-all font-medium text-sm ${errors.name ? 'border-rose-500' : 'border-slate-200 dark:border-slate-800'}`}
                placeholder="John Doe"
              />
              {errors.name && <p className="text-rose-500 dark:text-rose-400 text-xs mt-1.5 font-medium">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Email Address</label>
              <input
                type="email"
                {...register("email", { required: "Email is required" })}
                className={`w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-950 border rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-500/20 dark:focus:ring-indigo-500/40 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition-all font-medium text-sm ${errors.email ? 'border-rose-500' : 'border-slate-200 dark:border-slate-800'}`}
                placeholder="you@example.com"
              />
              {errors.email && <p className="text-rose-500 dark:text-rose-400 text-xs mt-1.5 font-medium">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Password</label>
              <input
                type="password"
                {...register("password", { required: "Password is required", minLength: { value: 6, message: "Must be at least 6 characters" } })}
                className={`w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-950 border rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-500/20 dark:focus:ring-indigo-500/40 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition-all font-medium text-sm ${errors.password ? 'border-rose-500' : 'border-slate-200 dark:border-slate-800'}`}
                placeholder="••••••••"
              />
              {errors.password && <p className="text-rose-500 dark:text-rose-400 text-xs mt-1.5 font-medium">{errors.password.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Account Type</label>
              <select
                {...register("role", { required: "Please select an account type" })}
                className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-500/20 dark:focus:ring-indigo-500/40 text-slate-900 dark:text-white font-medium text-sm transition-all"
              >
                <option value="USER">Standard User (Browse apps)</option>
                <option value="DEVELOPER">Developer (Publish apps)</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full bg-slate-900 dark:bg-indigo-600 text-white py-3.5 rounded-xl font-bold hover:bg-indigo-600 dark:hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-500/30 transition-all duration-300 mt-6 text-sm"
            >
              Create Account
            </button>
          </form>

          <div className="mt-8 text-center text-sm font-medium text-slate-500 dark:text-slate-400 relative z-50">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 font-bold transition-colors">
              Sign in here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}