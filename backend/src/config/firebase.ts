import admin from 'firebase-admin';
import { env, firebaseConfigured } from '@/config/env';

let app: admin.app.App | null = null;

export function getFirebaseApp(): admin.app.App | null {
  if (!firebaseConfigured) {
    return null;
  }

  if (!app) {
    app = admin.initializeApp({
      credential: admin.credential.cert({
        projectId: env.FIREBASE_PROJECT_ID,
        clientEmail: env.FIREBASE_CLIENT_EMAIL,
        // .env stores the key with literal "\n" sequences; convert back to real newlines.
        privateKey: env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      }),
    });
  }

  return app;
}
