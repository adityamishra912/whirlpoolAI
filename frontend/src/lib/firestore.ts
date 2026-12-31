"use client";
import {addDoc,collection,doc,getDoc,getDocs,limit,orderBy,query,serverTimestamp,updateDoc,where} from "firebase/firestore";import {db} from "./firebase";
export type Model={id:string;Name:string;Mid:string;Tools:string[];Provider?:string;Enabled?:boolean};
export async function listModels():Promise<Model[]>{const s=await getDocs(query(collection(db,"models"),where("Enabled","==",true)));return s.docs.map(d=>({id:d.id,...d.data()} as Model))}
export async function listChats(uid:string){const s=await getDocs(query(collection(db,"chats"),where("uid","==",uid),orderBy("updatedAt","desc"),limit(30)));return s.docs.map(d=>({id:d.id,...d.data()}))}
export async function createChat(uid:string,m:Model){const d=await addDoc(collection(db,"chats"),{uid,mid:m.Mid,modelId:m.id,title:"New conversation",createdAt:serverTimestamp(),updatedAt:serverTimestamp()});return d.id}
export async function getChat(chatId:string,uid:string){const s=await getDoc(doc(db,"chats",chatId));if(!s.exists()||s.data().uid!==uid)throw new Error("Conversation not found");return s.data()}
export async function listMessages(chatId:string,uid:string){const s=await getDocs(query(collection(db,"chatHistory"),where("chatId","==",chatId),where("uid","==",uid),orderBy("createdAt","asc")));return s.docs.map(d=>({id:d.id,...d.data()}))}
export async function saveMessage(chatId:string,uid:string,role:"user"|"assistant",message:string){await addDoc(collection(db,"chatHistory"),{chatId,uid,role,message,createdAt:serverTimestamp()});await updateDoc(doc(db,"chats",chatId),{updatedAt:serverTimestamp()})}
