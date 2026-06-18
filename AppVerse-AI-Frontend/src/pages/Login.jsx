import { useForm } from "react-hook-form";
import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom"; 
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";

export default function Login() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [apiError, setApiError] = useState("");

  const onSubmit = async (data) => {
    setApiError("");
    try {
      const response = await api.post("/auth/login", {
        email: data.email,
        password: data.password
      });

      const { token, user } = response.data;
      login({
        ...user,
        token: token 
      });

      navigate("/"); 
    } catch (err) {
      console.error(err);
      if (err.response && err.response.status === 401) {
        setApiError("Invalid email or password. Please try again.");
      } else {
        setApiError("Failed to connect to the authentication server.");
      }
    }
  };
  
  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden transition-colors duration-300">
      
      {/* Ambient Background Glows */}
      <div className="absolute top-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-400/20 dark:bg-indigo-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/3 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-purple-400/20 dark:bg-purple-600/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-md w-full relative z-10">
        
        {/* Glassmorphism Card */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-8 sm:p-10 rounded-3xl shadow-2xl shadow-indigo-900/5 border border-white dark:border-slate-800 transition-colors duration-300">
          
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 mb-2 tracking-tight">
              Welcome Back
            </h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">
              Sign in to continue to AppVerse
            </p>
          </div>
          
          {apiError && (
            <div className="bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 p-4 rounded-xl text-sm mb-6 border border-rose-100 dark:border-rose-800/50 font-medium text-center">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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
                {...register("password", { required: "Password is required" })}
                className={`w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-950 border rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-500/20 dark:focus:ring-indigo-500/40 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition-all font-medium text-sm ${errors.password ? 'border-rose-500' : 'border-slate-200 dark:border-slate-800'}`}
                placeholder="••••••••"
              />
              {errors.password && <p className="text-rose-500 dark:text-rose-400 text-xs mt-1.5 font-medium">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              className="w-full bg-slate-900 dark:bg-indigo-600 text-white py-3.5 rounded-xl font-bold hover:bg-indigo-600 dark:hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-500/30 transition-all duration-300 mt-4 text-sm"
            >
              Sign In
            </button>
          </form>

          <div className="mt-8 text-center text-sm font-medium text-slate-500 dark:text-slate-400 relative z-50">
            Don't have an account?{' '}
            <Link to="/register" className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 font-bold transition-colors">
              Sign up now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}