const admin = require("firebase-admin");

let app;

function init() {
  if (app) return app;
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (!projectId || !clientEmail || !privateKey) {
    return null;
  }

  app = admin.initializeApp({
    credential: admin.credential.cert({
      projectId,
      clientEmail,
      privateKey: privateKey.replace(/\\n/g, "\n")
    })
  });
  return app;
}

async function sendToTokens(tokens, payload) {
  const app = init();
  if (!app || !tokens.length) return { successCount: 0, failureCount: 0 };
  return admin.messaging().sendEachForMulticast({
    tokens,
    notification: {
      title: payload.title,
      body: payload.message
    },
    data: payload.data || {}
  });
}

module.exports = { sendToTokens };
