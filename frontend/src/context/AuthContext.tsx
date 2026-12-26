import { createContext, useContext } from 'react';

export interface contact {
  _id: string;
  username: string;
  profilePic?: {
    url: string | null;
    public_id: string | null;
  };
}

export interface group {
  _id: string;
  name: string;
}

export interface User {
  _id: string;
  email: string;
  username: string;
  contacts: contact[];
  groups: group[];
  profilePic?: {
    url: string | null;
    public_id: string | null;
  };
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
