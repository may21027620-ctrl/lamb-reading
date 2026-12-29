// The child's side: an anonymous device account that can write only its own children's progress.
import {auth,db} from './fb.js';
import {signInAnonymously} from 'firebase/auth';
import {doc,getDoc,setDoc,deleteDoc,serverTimestamp} from 'firebase/firestore';
const me=async()=>{await auth.authStateReady();return auth.currentUser||(await signInAnonymously(auth)).user};
const ref=(u,c,k)=>doc(db,'classes',c,'kids',u.uid.slice(0,12)+'_'+k);
export const className=async c=>{await me();const d=await getDoc(doc(db,'classes',c));return d.exists()?d.data().name:null};
export const push=async(c,k,data)=>{const u=await me();await setDoc(ref(u,c,k),{...data,uid:u.uid,at:serverTimestamp()})};
export const remove=async(c,k)=>{const u=await me();await deleteDoc(ref(u,c,k))};
