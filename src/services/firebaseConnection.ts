// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore} from "firebase/firestore";
import { getAuth } from 'firebase/auth';
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBplTh7_ltMlmWWHkhqOKfrZm-7Arbyl1M",
  authDomain: "israell-dev.firebaseapp.com",
  projectId: "israell-dev",
  storageBucket: "israell-dev.firebasestorage.app",
  messagingSenderId: "720061419942",
  appId: "1:720061419942:web:bfba3c860fb0d043b23f67"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };