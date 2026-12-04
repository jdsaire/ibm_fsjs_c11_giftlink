// requireAuth.js: lets a request through only with a valid login token (D-05).
// The client sends the token from login or register as:
//   Authorization: Bearer <token>
import jwt from 'jsonwebtoken';

export default function requireAuth(req, res, next) {
  const [scheme, token] = (req.get('Authorization') ?? '').split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Login required' });
  }

  try {
    // Checks the signature with JWT_SECRET and refuses an expired token.
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.user.id;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}
