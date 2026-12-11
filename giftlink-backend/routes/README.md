# routes

One file per group of endpoints, each mounted in [`../app.js`](../app.js):

- [`giftRoutes.js`](giftRoutes.js) at `/api/gifts`: the list, one gift, authenticated gift creation, and authenticated gift comments.
- [`searchRoutes.js`](searchRoutes.js) at `/api/search`: the search filters.
- [`authRoutes.js`](authRoutes.js) at `/api/auth`: register, login, and profile update, with input validation, unique email enforcement, and IP rate limiting.
