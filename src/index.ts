import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
admin.initializeApp();

// On user create: create profile doc
export const onUserCreate = functions.auth.user().onCreate(async (user) => {
  const db = admin.firestore();
  await db.collection('users').doc(user.uid).set({
    email: user.email,
    displayName: user.displayName || '',
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    role: 'user'
  }, { merge: true });
});

// Schedule reminder (dummy)
export const scheduleReminder = functions.pubsub.schedule('every 24 hours').onRun(async () => {
  console.log('Reminder tick');
});

// Create appointment (HTTP skeleton)
export const createAppointment = functions.https.onCall(async (data, context) => {
  if(!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Auth required');
  const { petId, vetId, dateTime } = data;
  const db = admin.firestore();
  const ref = await db.collection('appointments').add({
    ownerId: context.auth.uid, petId, vetId, dateTime, status: 'scheduled',
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });
  return { id: ref.id };
});
