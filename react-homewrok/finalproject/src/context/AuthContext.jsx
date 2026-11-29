import React, { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

const USERS_KEY = "cryptopulse_users";
const SESSION_KEY = "cryptopulse_session";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.user && parsed?.token) {
          setUser(parsed.user);
          setToken(parsed.token);
        }
      }
    } catch {
      localStorage.removeItem(SESSION_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  const register = ({ username, email, password }) => {
    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanUsername || !cleanEmail || !password) {
      throw new Error("Please fill in all fields.");
    }
    if (password.length < 4) {
      throw new Error("Password must be at least 4 characters long.");
    }

    const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    const exists = users.some(
      (u) =>
        u.email.toLowerCase() === cleanEmail ||
        u.username.toLowerCase() === cleanUsername.toLowerCase()
    );

    if (exists) {
      throw new Error("This username or email is already registered.");
    }

    const newUser = {
      id: Date.now().toString(),
      username: cleanUsername,
      email: cleanEmail,
      password,
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    const newToken = `cp_token_${btoa(`${cleanEmail}:${Date.now()}`)}`;
    const sessionUser = {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
    };

    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ user: sessionUser, token: newToken })
    );
    setUser(sessionUser);
    setToken(newToken);
  };

  const login = ({ identifier, password }) => {
    const cleanId = identifier.trim().toLowerCase();

    if (!cleanId || !password) {
      throw new Error("Please enter your username/email and password.");
    }

    const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    const matched = users.find(
      (u) =>
        (u.email.toLowerCase() === cleanId ||
          u.username.toLowerCase() === cleanId) &&
        u.password === password
    );

    if (!matched) {
      throw new Error("Invalid username/email or password.");
    }

    const newToken = `cp_token_${btoa(`${matched.email}:${Date.now()}`)}`;
    const sessionUser = {
      id: matched.id,
      username: matched.username,
      email: matched.email,
    };

    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ user: sessionUser, token: newToken })
    );
    setUser(sessionUser);
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        loading,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return ctx;
}