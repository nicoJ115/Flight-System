import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCnrNujindFU5itPa7Gkaf9BfmPWX8571E",
  authDomain: "project-firebase-agile-3.firebaseapp.com",
  projectId: "project-firebase-agile-3",
  storageBucket: "project-firebase-agile-3.firebasestorage.app",
  messagingSenderId: "688480576824",
  appId: "1:688480576824:web:87c3725ff8b006a6140dcd"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function run() {
  console.log("Fetching User collection...");
  try {
    const querySnapshot = await getDocs(collection(db, "User"));
    const users = [];
    querySnapshot.forEach((doc) => {
      users.push({ id: doc.id, ...doc.data() });
    });
    console.log("Found", users.length, "documents in 'User':");
    console.log(JSON.stringify(users, null, 2));
    
    // Check if there is another collection "users"
    const lowerUsers = await getDocs(collection(db, "users"));
    console.log("Found", lowerUsers.size, "documents in 'users'");

  } catch (err) {
    console.error(err);
  }
}

run();
