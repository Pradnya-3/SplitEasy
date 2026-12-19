import { useState, useEffect } from "react";
import "./App.css";
import "./extra.css";
import { request, getToken, saveToken, clearToken, setUnauthorizedHandler } from "./api";
import AuthPage from "./AuthPage";
import GroupList from "./GroupList";
import GroupPage from "./GroupPage";

function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(!!getToken()); // true while we verify a saved token
  const [group, setGroup] = useState(null); // the group that is open

  function logout() {
    clearToken();
    setUser(null);
    setGroup(null);
  }

  function handleLogin(data) {
    saveToken(data.token);
    setUser(data.user);
  }

  useEffect(() => {
    setUnauthorizedHandler(logout); // any 401 logs the user out
    if (!getToken()) return;
    request("/api/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  if (checking) return <p className="loading">Loading...</p>;

  if (!user) return <AuthPage onLogin={handleLogin} />;

  return (
    <div className="app">
      <div className="topbar">
        <b>SplitEasy</b>
        <span>
          Hi, {user.name}
          <button className="logout" onClick={logout}>
            Logout
          </button>
        </span>
      </div>

      {group ? (
        <GroupPage group={group} onBack={() => setGroup(null)} />
      ) : (
        <GroupList onOpen={setGroup} />
      )}
    </div>
  );
}

export default App;