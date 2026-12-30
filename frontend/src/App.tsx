import Welcome from './pages/Welcome';
import Home from './pages/Home';
import NotFound from './pages/NotFound';

import { useState, useEffect } from 'react';
import { Route, Routes, Navigate } from 'react-router';

import { AuthContext } from './context/AuthContext';
import { useErrorSuccess } from './context/ErrorSuccessContext';
import type { User } from './context/AuthContext';
import { API_URL } from './config';

const API: string = `${API_URL}/api`;

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loggedin, setLoggedin] = useState<boolean | null>(null);
  const showErrorSuccess = useErrorSuccess();

  async function getMe() {
    try {
      const res = await fetch(`${API}/users/me`, {
        credentials: 'include',
      });

      const data = await res.json();

      if (!res.ok) {
        setUser(null);
        setLoggedin(false);
        return;
      }

      setUser(data.data.user);
      setLoggedin(true);
    } catch (err) {
      setUser(null);
      setLoggedin(false);
      showErrorSuccess('Cannot reach the server', 'bg-red-700');
    }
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
        setLoggedin,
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

        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthContext.Provider>
  );
}

export default App;
