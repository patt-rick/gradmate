import { initializeApp, getApps, cert, App } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

let adminApp: App;

function getAdminApp(): App {
  if (getApps().length > 0) {
    return getApps()[0];
  }

  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

  if (serviceAccountKey) {
    const serviceAccount = JSON.parse(serviceAccountKey);
    adminApp = initializeApp({
      credential: cert(serviceAccount),
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    });
  } else {
    // Use application default credentials (for Cloud Run)
    adminApp = initializeApp({
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    });
  }

  return adminApp;
}

const adminDb = () => {
  const app = getAdminApp();
  const dbName = process.env.NEXT_PUBLIC_FIRESTORE_DATABASE || "(default)";
  return getFirestore(app, dbName);
};

const adminAuth = () => {
  const app = getAdminApp();
  return getAuth(app);
};

export { adminDb, adminAuth, getAdminApp };
