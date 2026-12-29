import { createContext, useContext } from 'react';
import type { Dispatch, SetStateAction } from 'react';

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
  groupPic?: {
    url: string | null;
    public_id: string | null;
  };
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
  setUser: Dispatch<SetStateAction<User | null>>;
  loggedin: boolean;
  setLoggedin: Dispatch<SetStateAction<boolean | null>>;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthContext.Provider');
  }

  return context;
}
