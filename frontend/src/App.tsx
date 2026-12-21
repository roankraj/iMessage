import Welcome from './pages/Welcome';
import Home from './pages/Home';

import { useState, useEffect } from 'react';
import { Route, Routes } from 'react-router';

const API: string = 'http://localhost:3000/api';

function App() {
  const [loggedin, setLoggedin] = useState<boolean | null>(null);

  useEffect(() => {
    // fetch(`${API}/users/me`);
  });
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/welcome" element={<Welcome API={API} />} />
    </Routes>
  );
}

export default App;
