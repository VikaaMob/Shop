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
let UPI_ID = "servicestationpay@ybl";   // apni UPI ID daalo, jaise name@bank (isi par registration fee aayegi)
// admin panel se badalta hai (config/app.billing)
let BILL={regFee:990,offerFee:299,offerShops:20,offerUsed:0,cashback:100,trialDays:15};
const offerOn=()=>BILL.offerUsed<BILL.offerShops;
let NEW_DAY_RATE=3; // bina plan: naya phone ₹ per phone per din
// plan badlo to firestore.rules me bhi rate badalna
const NEW_MOBILE_RATE = 0; // naya mobile add karne ki koi fees nahi, sirf monthly plan
let OLD_RATE = 5; // purana phone: ₹5 per phone per din, plan zaroori nahi
let OLD_MIN = 5; // bina plan wali dukan grahak ko tabhi dikhegi jab itne purane phone list hon
let SEAT_RATE = 5; // extra salesman ID: ₹5 per din
let EXTRA_MOBILE_RATE = 10; // plan ki limit ke upar har naya phone
const PLANS={
  website:{n:'Website',p:299,d:'Website only; up to 20 mobile listings',mobiles:20,seats:0,freeUploads:0,whatsapp:false,instagram:false,delivery:false},
  starter:{n:'Starter',p:449,d:'50 mobile listings, 2 salesman logins and WhatsApp',mobiles:50,seats:2,freeUploads:0,whatsapp:true,instagram:false,delivery:false},
  growth:{n:'Growth',p:849,d:'100 mobile listings, 5 salesman logins, free price updates and Instagram',mobiles:100,seats:5,freeUploads:0,whatsapp:true,instagram:true,delivery:false},
  business:{n:'Business',p:1449,d:'300 mobile listings, 8 salesman logins, unlimited price updates and delivery',mobiles:300,seats:8,freeUploads:0,whatsapp:true,instagram:true,delivery:true}
};
