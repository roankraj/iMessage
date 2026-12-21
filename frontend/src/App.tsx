import Login from './Login';
import Chat from './Chat';

import { useState, useEffect } from 'react';

const API: string = 'http://localhost:3000/api';

function App() {
  const [loggedin, setLoggedin] = useState<boolean | null>(null);

  useEffect(() => {
    fetch(`${API}/users/me`);
  });
  return (
    <>
      <Login API={API} />
      <Chat />
    </>
  );
}

export default App;
