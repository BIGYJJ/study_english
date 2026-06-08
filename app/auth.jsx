// Auth context — provides user state + login/logout across the app
const { createContext, useContext, useState, useEffect } = React;

const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if we have a token and load user info
    const token = localStorage.getItem("lumen_token");
    if (token) {
      window.api.me()
        .then(data => setUser(data.user))
        .catch(() => localStorage.removeItem("lumen_token"))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  async function login(email, password) {
    const data = await window.api.login(email, password);
    window.api.setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function localLogin(name = "本地学习者") {
    const data = await window.api.localLogin(name);
    window.api.setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function register(name, email, password) {
    const data = await window.api.register(name, email, password);
    window.api.setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  function logout() {
    window.api.clearToken();
    setUser(null);
    window.location.hash = "#/login";
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, localLogin, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
