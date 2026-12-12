import { useEffect, useState } from "react";
import { NavLink, redirect, useLocation, useNavigate } from "react-router";
import { supabase } from "~/lib/supabase";
import type { ReactFormState } from "react-dom/client";
import { Link, } from "react-router"; 

export const meta = () => ([
    { title: "Resumind | Auth" },
    { name: "description", content: "Log In to the Auth" },
])

export const Auth = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null)
    

    const location = useLocation()
    const next = location.pathname.split('next-')[1]
    const navigate = useNavigate()

    const HandleAuth = async (e: React.FormEvent) => {
      e.preventDefault()
      setIsLoading(true)
      setError(null)
      
      // SignUp function
      const SignUp = async() => {
        const { data, error } = await supabase.auth.signUp({
          email: email,
          password: password,
          options: {
            emailRedirectTo: window.location.origin + "/auth",
          },
        });
      }
      }

      // SignIn function
      const SignIn = async() => {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) {
          setError("Error Occured:" + signInError.message);
          setIsLoading(false);
          return;
        }
        navigate("/");
      }

      const SignOut = async() => {
        await supabase.auth.signOut();
      }
    

    return (
      <main className="bg-[url('/images/bg-auth.svg')] bg-cover min-h-screen flex items-center justify-center">
        <div className="gradient-border shadow-lg">
          <section className="flex flex-col gap-8 bg-white rounded-2xl p-10">
            <div className="flex flex-col items-center gap-2 text-center">
              <h1>Welcome</h1>
              <h2>Log In to Continue Your Job Journey</h2>
            </div>
            <div>
              {isLoading ? (
                <button className="auth-button animate-pulse">
                  <p>Signing you in...</p>
                </button>
              ) : (
                <div>
                  <form onSubmit={HandleAuth}>
                    <label htmlFor="email">Email</label>
                    <input
                      type="email"
                      id="email"
                      placeholder="m@example.com"
                      onChange={(e) => setEmail(e.target.value)}
                      value={email}
                      required
                    />
                    <label htmlFor="password">Password</label>
                    <input
                      type="password"
                      id="password"
                      placeholder="Enter your Password"
                      onChange={(e) => setPassword(e.target.value)}
                      value={password}
                      required
                    />
                    <NavLink
                      to="auth/forgot-password"
                      className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                    >
                      Forgot your password?
                    </NavLink>
                    {error && <p className="text-sm text-red-500">{error}</p>}
                    <button className="auth-button" type="submit">
                      Login
                    </button>
                  </form>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    );
};

export default Auth;
