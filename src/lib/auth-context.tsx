'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import Cookies from 'js-cookie';
import { authApi } from '@/lib/api';

interface User {
    id: string;
    email: string;
    fullName: string;
    role: string;
}

interface Org {
    id: string;
    name: string;
}

interface AuthContextType {
    user: User | null;
    org: Org | null;
    token: string | null;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, fullName: string, orgName: string) => Promise<void>;
    logout: () => void;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [org, setOrg] = useState<Org | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const saved = Cookies.get('token');
        if (saved) {
            setToken(saved);
            authApi.me().then(res => {
                setUser(res.data.user);
                setOrg(res.data.organization);
            }).catch(() => {
                Cookies.remove('token');
            }).finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (email: string, password: string) => {
        const res = await authApi.login({ email, password });
        Cookies.set('token', res.data.token, { expires: 7 });
        setToken(res.data.token);
        setUser(res.data.user);
        setOrg(res.data.organization);
    };

    const register = async (email: string, password: string, fullName: string, orgName: string) => {
        const res = await authApi.register({ email, password, fullName, orgName });
        Cookies.set('token', res.data.token, { expires: 7 });
        setToken(res.data.token);
        setUser(res.data.user);
        setOrg(res.data.organization);
    };

    const logout = () => {
        Cookies.remove('token');
        setToken(null);
        setUser(null);
        setOrg(null);
    };

    return (
        <AuthContext.Provider value={{ user, org, token, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};
