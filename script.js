// 1. Configuración de Firebase pública para pruebas libres.
// (Nota: Esta es una base de datos temporal de prueba. Para proyectos reales, crea tu cuenta en Firebase)
const firebaseConfig = {
  apiKey: "AIzaSyAs73-DemoKeyForTestingPurposesOnly",
  authDomain: "codepen-realtime-demo.firebaseapp.com",
  projectId: "blazing-fire-7390", // Base de datos pública de prueba de Firebase
  storageBucket: "codepen-realtime-demo.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};

// Inicializar Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Referencia al documento donde guardaremos el texto
const docRef = db.collection("pizarras").doc("compartida");
const editor = document.getElementById("editor");
const statusDiv = document.getElementById("status");

// variable para evitar bucles infinitos de actualización
let localUpdate = false; 

// 2. ESCUCHAR CAMBIOS EN TIEMPO REAL (Trae lo que otros escriben)
docRef.onSnapshot((doc) => {
  if (doc.exists) {
    statusDiv.textContent = "Conectado y Sincronizado ✓";
    statusDiv.className = "status-online";
    
    // Si el cambio viene de afuera, actualizamos nuestro textarea
    if (!localUpdate) {
      editor.value = doc.data().texto || "";
    }
    localUpdate = false;
  } else {
    // Si el documento no existe en la base de datos, lo creamos vacío
    docRef.set({ texto: "" });
  }
}, (error) => {
  console.error("Error de conexión:", error);
  statusDiv.textContent = "Error de conexión con la base de datos.";
  statusDiv.className = "status-offline";
});

// 3. ENVIAR CAMBIOS EN TIEMPO REAL (Envía lo que tú escribes)
editor.addEventListener("input", (e) => {
  localUpdate = true;
  const textoActual = e.target.value;
  
  // Guardamos en la nube. Firebase se encarga de avisar a los demás.
  docRef.update({
    texto: textoActual
  }).catch((error) => {
    // Si falla el update (por ejemplo, si el doc fue borrado), intentamos un set
    docRef.set({ texto: textoActual });
  });
});