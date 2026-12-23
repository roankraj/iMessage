import Welcome from './pages/Welcome';
import Home from './pages/Home';

import { useState, useEffect } from 'react';
import { Route, Routes, Navigate } from 'react-router';

import { AuthContext } from './context/AuthContext';
import type { contact, User } from './context/AuthContext';
import { socket } from './socket';

const API: string = 'http://localhost:3000/api';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loggedin, setLoggedin] = useState<boolean | null>(null);

  async function getMe() {
    const res = await fetch(`${API}/users/me`, {
      credentials: 'include',
    });

    if (!res.ok) {
      setUser(null);
      setLoggedin(false);
      return;
    }

    const data = await res.json();
    setUser(data.data.user);
    setLoggedin(true);
  }

  useEffect(() => {
    getMe();
  }, []);

  if (loggedin === null) {
    return (
      <div className="bg-[#151515] w-full h-screen flex flex-col items-center justify-center">
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loggedin,
      }}
    >
      <Routes>
        <Route
          path="/"
          element={loggedin ? <Home /> : <Navigate to="/welcome" replace />}
        />

        <Route
          path="/welcome"
          element={
            loggedin ? (
              <Navigate to="/" replace />
            ) : (
              <Welcome API={API} onLogin={getMe} />
            )
          }
        />
      </Routes>
    </AuthContext.Provider>
  );
}

export default App;
