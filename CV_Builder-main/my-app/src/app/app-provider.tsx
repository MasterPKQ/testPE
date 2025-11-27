'use client'

import { UserInfo } from "@/types/userInfo";
import { createContext, useContext, useState } from "react";

const AppContext = createContext<{
  token: string;
  setToken: (token: string) => void;
  userInfo: UserInfo | null;
  setUserInfo: (userInfo: UserInfo | null) => void;
}>({
  token: '',
  setToken: () => {},
  userInfo: null,
  setUserInfo: () => {},
});


export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
}

export default function AppProvider({children, initialToken, initialUserInfo}: {children: React.ReactNode, initialToken?: string, initialUserInfo?: UserInfo}) {
    const [token, setToken] = useState(initialToken || '');
    const [userInfo, setUserInfo] = useState(initialUserInfo || null);
    return (
        <AppContext.Provider value={{token, setToken, userInfo, setUserInfo}}>
            {children}
        </AppContext.Provider>
    )
}

export function SetTokenIntoAppContext({initialToken, initialUserInfo}: {initialToken?: string, initialUserInfo?: UserInfo}) {
    const [token, setToken] = useState(initialToken || '');
    const [userInfo, setUserInfo] = useState(initialUserInfo || null);
    return (
        <AppContext.Provider value={{token, setToken, userInfo, setUserInfo}}>
        </AppContext.Provider>
    )
}