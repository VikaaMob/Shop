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
const NEW_MOBILE_RATE = 5; // one-time wallet debit for each first-time new mobile listing
const OLD_RATE = 10; // one-time wallet debit per used mobile listing
const PLANS={
  website:{n:'Website',p:299,d:'Website only; up to 20 mobile listings',mobiles:20,seats:0,freeUploads:0,whatsapp:false,instagram:false,delivery:false},
  starter:{n:'Starter',p:450,d:'30 mobile listings, 2 salesman logins and WhatsApp',mobiles:30,seats:2,freeUploads:30,whatsapp:true,instagram:false,delivery:false},
  growth:{n:'Growth',p:850,d:'60 mobile listings, 5 salesman logins, 30 free uploads, free price updates and Instagram',mobiles:60,seats:5,freeUploads:30,whatsapp:true,instagram:true,delivery:false},
  business:{n:'Business',p:1450,d:'100 mobile listings, 8 salesman logins, 60 free uploads, unlimited price updates and delivery',mobiles:100,seats:8,freeUploads:60,whatsapp:true,instagram:true,delivery:true}
};
