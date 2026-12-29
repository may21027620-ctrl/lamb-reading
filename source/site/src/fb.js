// Shared connection to the database. The settings live in site-config.js.
import {initializeApp} from 'firebase/app';
import {getAuth,connectAuthEmulator} from 'firebase/auth';
import {getFirestore,connectFirestoreEmulator} from 'firebase/firestore';
const S=window.SITE;
export const app=initializeApp(S.firebase), auth=getAuth(app), db=getFirestore(app);
if(S.emulator&&location.hostname=='127.0.0.1'){connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});connectFirestoreEmulator(db,'127.0.0.1',8085)}
