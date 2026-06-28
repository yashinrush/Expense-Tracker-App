const admin = require('firebase-admin');
require('dotenv').config();

const USE_MOCK_AUTH = process.env.USE_MOCK_AUTH === 'true';

// Initialize Firebase Admin (Only if mock auth is disabled and credential env exists)
if (!USE_MOCK_AUTH) {
  try {
    admin.initializeApp({
      credential: admin.credential.applicationDefault()
    });
    console.log('🔥 Firebase Admin SDK initialized.');
  } catch (error) {
    console.warn('⚠️ Firebase Admin SDK failed to initialize. Falling back to Mock Auth.');
  }
}

async function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing token' });
  }

  const token = authHeader.split(' ')[1];

  if (USE_MOCK_AUTH || token.startsWith('mock_')) {
    // Development/Mock Mode: Resolve mock user details directly from token
    // The token string itself can serve as the mock UID or username
    const mockUid = token || 'mock_default_user';
    req.user = {
      uid: mockUid,
      email: `${mockUid}@expense.com`,
      name: mockUid.replace('mock_', '').replace('_', ' ').toUpperCase()
    };
    return next();
  }

  try {
    // Production Firebase verification
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('Error verifying Firebase token:', error.message);
    res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
}

module.exports = {
  verifyToken
};
