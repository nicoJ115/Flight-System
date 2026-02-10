import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy
} from "firebase/firestore";

const firebaseConfig = {
  // Paste your config here from Firebase Console
  apiKey: "AIzaSyCnrNujindFU5itPa7Gkaf9BfmPWX8571E",
  authDomain: "project-firebase-agile-3.firebaseapp.com",
  projectId: "project-firebase-agile-3",
  storageBucket: "project-firebase-agile-3.firebasestorage.app",
  messagingSenderId: "688480576824",
  appId: "1:688480576824:web:87c3725ff8b006a6140dcd",
};
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
// Reference to the "songs" collection
const songCol = collection(db, "songs");

// Create logic to add a new song
const addForm = document.querySelector("#AddSong");
addForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // Stop page refresh
  const newSong = {
    title: addForm.title.value,
    artist: addForm.artist.value,
    year: addForm.year.value,
    rating: addForm.rating.value,
  };
  try {
    const docRef = await addDoc(songCol, newSong);
    console.log("Success! Document ID:", docRef.id);
    addForm.reset(); // Clear inputs
  } catch (error) {
    console.error("Error adding document:", error);
  }
});


// Delete logic for removing a song
const deleteForm = document.querySelector("#DeleteSong");
deleteForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const idToDelete = deleteForm.songID.value;
  try {
    const docRef = doc(db, "songs", idToDelete);
    await deleteDoc(docRef);
    console.log("Document successfully deleted!");
    deleteForm.reset();
  } catch (error) {
    console.error("Error removing document:", error);
  }
});

// Rerad in real-time when a song is added or deleted
const songList = document.getElementById("songs");
// Optional: sort by year
const q = query(songCol, orderBy("year"));
onSnapshot(q, (snapshot) => {
  songList.innerHTML = ""; // Clear current list
  snapshot.docs.forEach((docSnap) => {
    const data = docSnap.data();
    const id = docSnap.id;
    songList.innerHTML += `
<div class="song-card">
<h3>${data.title} (${data.year})</h3>
<p>Artist: ${data.artist}</p>
<p>Rating: ${data.rating}</p>
<small>ID: ${id}</small>
</div>
<hr>
`;
  });
});
