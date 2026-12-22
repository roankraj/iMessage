import { createContext, useContext } from 'react';

export interface contact {
  username: string;
  email: string;
}

export interface User {
  email: string;
  username: string;
  contacts: contact[];
}

interface AuthContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  loggedin: boolean;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthContext.Provider');
  }

  return context;
}
