import { useState, useEffect } from "react";
import SuperAdminDashboard from "./SuperAdminDashboard";
import AdminDashboard from "./AdminDashboard";
import EmployeeDashboard from "./EmployeeDashboard";


function App() {

  // -----------------------------
  // 1. REACT STATES
  // -----------------------------
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  const backendBaseUrl = "http://127.0.0.1:8000";

  // -----------------------------
  // 2. LOAD TOKEN + USER FROM LOCAL STORAGE (RUNS ONCE)
  // -----------------------------
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
  }, []);


  // -----------------------------
  // 3. HANDLE LOGIN FUNCTION
  // -----------------------------
  async function handleLogin(e) {
    e.preventDefault();
    setError("");

    try {
      // Request JWT token
      const tokenRes = await fetch(`${backendBaseUrl}/api/token/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!tokenRes.ok) {
        setError("Invalid username or password");
        return;
      }

      const tokenData = await tokenRes.json();
      setToken(tokenData.access);

      // Fetch user details
      const userRes = await fetch(`${backendBaseUrl}/api/me/`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${tokenData.access}`,
        },
      });

      const userData = await userRes.json();
      setUser(userData);

      // Save to localStorage
      localStorage.setItem("token", tokenData.access);
      localStorage.setItem("user", JSON.stringify(userData));
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Check console.");
    }
  }


  // -----------------------------
  // 4. HANDLE LOGOUT FUNCTION
  // -----------------------------
  function handleLogout() {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }


  // -----------------------------
  // 5. LOGGED-IN DASHBOARD RENDER
  // -----------------------------
  if (user && token) {
    let DashboardComponent;

    if (user.role === "superadmin") {
      DashboardComponent = SuperAdminDashboard;
    } else if (user.role === "admin") {
      DashboardComponent = AdminDashboard;
    } else {
      DashboardComponent = EmployeeDashboard;
    }

    return (
      <div style={{ padding: "20px" }}>
        <p>
          Logged in as <b>{user.username}</b> ({user.role})
        </p>

        {/* HERE IS LOGOUT BUTTON */}
        <button onClick={handleLogout}>Logout</button>

        <DashboardComponent />
      </div>
    );
  }


  // -----------------------------
  // 6. LOGIN FORM (WHEN NOT LOGGED IN)
  // -----------------------------
  return (
    <div style={{ maxWidth: "400px", margin: "50px auto" }}>
      <h1>Login</h1>

      <form onSubmit={handleLogin}>
        <label>Username</label>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter username"
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password"
        />

        <button type="submit">Login</button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}

export default App;
