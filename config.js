const cfg = {
  apiKey: "AIzaSyAl_cHGM8MUwcZ-fNXIRdXGzKnZvL334UU",
  authDomain: "mobilemarket-e8122.firebaseapp.com",
  projectId: "mobilemarket-e8122",
  storageBucket: "mobilemarket-e8122.firebasestorage.app",
  messagingSenderId: "919992818823",
  appId: "1:919992818823:web:5f164f88dbaadb2cd52c22",
  measurementId: "G-MT4JYLMQJ1"
};
let ADMIN_WA = "919193238838"; // VikaaTech WhatsApp number
let UPI_ID = "servicestationpay@ybl";   // apni UPI ID daalo, jaise name@bank (isi par ₹450 aayenge)
const JOIN_FEE = 450; // offer wala registration (poora wallet me wapas)
const OLD_FEE = 990;  // offer ke baad ka rate
// plan badlo to firestore.rules me bhi rate badalna
const OLD_RATE = 2; // purana mobile: ₹ per mobile per din (rules me bhi badalna)
const PLANS={basic:{n:'Basic',p:450,d:'Shop profile, location and mobile listings'},premium:{n:'Premium',p:850,d:'Basic + customer chat and price enquiries'},business:{n:'Business',p:1450,d:'All features including delivery'} };
