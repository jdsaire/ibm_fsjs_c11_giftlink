# middleware

Functions that run before a route's handler. This folder isn't in the course template; it was added for ruling D-05.

- [`requireAuth.js`](requireAuth.js) lets a request through only with a valid `Authorization: Bearer <token>` from login or register, and puts the user's id on `req.userId`. A missing, forged, or expired token gets 401. Used by `PUT /api/auth/update`, `POST /api/gifts`, and `POST /api/gifts/:id/comments`.
