

'use client';

import { createContext, useContext, useState, useMemo, type ReactNode, useEffect, useCallback } from 'react';
import { useLocalStorage } from './use-local-storage';
import type { AuthUser, LoggedInUser } from '@/lib/types';
import { defaultUserDatabase } from '@/lib/local-database';
import { isToday, isSameDay } from 'date-fns';
import { useRouter } from 'next/navigation';

type AuthContextType = {
  user: LoggedInUser | null;
  users: { [key: string]: AuthUser };
  isLoading: boolean;
  signup: (username: string, password: string) => { success: boolean; error?: string };
  login: (username: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useLocalStorage<{ [key: string]: AuthUser }>('users', {});
  const [currentUser, setCurrentUser] = useLocalStorage<string | null>('currentUser', null);
  const [userObject, setUserObject] = useState<LoggedInUser | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const initializeDefaultUser = useCallback(() => {
    if (!users.chandru) {
       setUsers(prev => ({...prev, 'chandru': { username: 'chandru', password: 'bitsathys031@', createdAt: new Date().toISOString() }}));
       Object.keys(defaultUserDatabase).forEach(key => {
            const typedKey = key as keyof typeof defaultUserDatabase;
            const userKey = `${typedKey}_chandru`;
            if (localStorage.getItem(userKey) === null) {
                const defaultValue = defaultUserDatabase[typedKey];
                localStorage.setItem(userKey, JSON.stringify(defaultValue));
            }
       });
       const defaultProfile = {
           displayName: 'Chandru',
           email: 'chandru@example.com',
           photoURL: `https://i.pravatar.cc/150?u=chandru@example.com`,
           dob: new Date(1990, 5, 15).toISOString(),
           createdAt: new Date().toISOString(),
       };
       localStorage.setItem('user-profile_chandru', JSON.stringify(defaultProfile));
    }
  }, [users, setUsers]);

  useEffect(() => {
    initializeDefaultUser();
  }, [initializeDefaultUser]);


  useEffect(() => {
    if (currentUser && users[currentUser]) {
      setUserObject({ username: currentUser });
      
      const rewardKey = `rewardState_${currentUser}`;
      const rewardState = JSON.parse(localStorage.getItem(rewardKey) || '{}');
      const today = new Date();
      const lastLogin = rewardState.lastLogin ? new Date(rewardState.lastLogin) : null;
      
      if (!lastLogin || !isSameDay(lastLogin, today)) {
          const newStreak = (lastLogin && isSameDay(new Date(lastLogin.getTime() + 86400000), today)) ? (rewardState.streak || 0) + 1 : 1;
          const newRewardState = {
              ...rewardState,
              streak: newStreak,
              lastLogin: today.toISOString()
          };
          localStorage.setItem(rewardKey, JSON.stringify(newRewardState));
      }

    } else {
      setUserObject(null);
    }
  }, [currentUser, users]);

  const signup = (username: string, password: string): { success: boolean; error?: string } => {
    if (users[username]) {
      return { success: false, error: 'Username already exists.' };
    }
    const newUser: AuthUser = { username, password, createdAt: new Date().toISOString() };
    const newUsers = { ...users, [username]: newUser };
    setUsers(newUsers);

    // Initialize database for the new user
    Object.keys(defaultUserDatabase).forEach(key => {
        const typedKey = key as keyof typeof defaultUserDatabase;
        const userKey = `${typedKey}_${username}`;
        let defaultValue = defaultUserDatabase[typedKey];

        if (typedKey === 'user-profile') {
           defaultValue = {
             ...defaultUserDatabase[typedKey],
             displayName: username,
             email: `${username}@example.com`,
             photoURL: `https://i.pravatar.cc/150?u=${username}@example.com`,
             createdAt: new Date().toISOString(),
           };
        }
        localStorage.setItem(userKey, JSON.stringify(defaultValue));
    });

    return { success: true };
  };

  const login = (username: string, password: string): { success: boolean; error?: string } => {
    const user = users[username];
    if (user && user.password === password) {
      setIsLoading(true);
      setTimeout(() => {
        setCurrentUser(username);
        router.push('/dashboard');
        setIsLoading(false);
      }, 2000);
      return { success: true };
    }
    return { success: false, error: 'Invalid username or password.' };
  };

  const logout = () => {
    setCurrentUser(null);
  };
  
  const value = useMemo(() => ({
    user: userObject,
    users: users || {},
    isLoading,
    signup,
    login,
    logout,
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [userObject, users, isLoading]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

    