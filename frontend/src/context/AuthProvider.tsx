"use client";
import {createContext,useContext,useEffect,useState} from "react";
import {onAuthStateChanged,type User} from "firebase/auth";
import {auth} from "@/lib/firebase";
const C=createContext<{user:User|null;loading:boolean}>({user:null,loading:true});
export function AuthProvider({children}:{children:React.ReactNode}){const[user,setUser]=useState<User|null>(null);const[loading,setLoading]=useState(true);useEffect(()=>{const unsubscribe=onAuthStateChanged(auth,u=>{setUser(u);setLoading(false);});return()=>{unsubscribe();};},[]);return <C.Provider value={{user,loading}}>{children}</C.Provider>}
export const useAuth=()=>useContext(C);
