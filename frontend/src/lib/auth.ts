"use client";
import {createUserWithEmailAndPassword,signInWithEmailAndPassword,signInWithPopup,updateProfile,signOut,type User} from "firebase/auth";
import {doc,getDoc,serverTimestamp,setDoc} from "firebase/firestore";
import {auth,db,googleProvider} from "./firebase";
async function profile(u:User,mode:"EMAIL"|"GOOGLE",name?:string){const ref=doc(db,"users",u.uid);const existing=await getDoc(ref);const data={id:u.uid,Name:name||u.displayName||"Whirlpool User",Email:u.email||"",Mode:mode,Platform:"WHIRLPOOL",PhotoURL:u.photoURL||null,LastLoginAt:serverTimestamp(),...(existing.exists()?{}:{CreatedAt:serverTimestamp()})};await setDoc(ref,data,{merge:true});}
export async function register(name:string,email:string,password:string){const c=await createUserWithEmailAndPassword(auth,email,password);await updateProfile(c.user,{displayName:name});await profile(c.user,"EMAIL",name);return c.user;}
export async function login(email:string,password:string){const c=await signInWithEmailAndPassword(auth,email,password);await profile(c.user,"EMAIL");return c.user;}
export async function googleLogin(){const c=await signInWithPopup(auth,googleProvider);await profile(c.user,"GOOGLE");return c.user;}
export const logout=()=>signOut(auth);
