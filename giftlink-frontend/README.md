# giftlink-frontend

React 18 single-page application bundled with Vite 5 on Node 26, paired with a self-contained static landing page at [`public/home.html`](public/home.html).

## Views and Routes

| Route | Component / Asset | Function |
|---|---|---|
| `/home.html` | [`public/home.html`](public/home.html) | Landing page with community tagline and `Get Started` entry link |
| `/`, `/app` | [`MainPage.js`](src/components/MainPage/MainPage.js) | Responsive gift catalogue grid (`16` seeded household items) |
| `/app/search` | [`SearchPage.js`](src/components/SearchPage/SearchPage.js) | Category, condition, max age slider (`1` to `10` years), and keyword search |
| `/app/product/:productId` | [`DetailsPage.js`](src/components/DetailsPage/DetailsPage.js) | Protected gift detail view with attributes and member comment thread |
| `/app/login` | [`LoginPage.js`](src/components/LoginPage/LoginPage.js) | JWT login form storing session credentials in `sessionStorage` |
| `/app/register` | [`RegisterPage.js`](src/components/RegisterPage/RegisterPage.js) | Member registration with minimum 8-character password enforcement |
| `/app/profile` | [`Profile.js`](src/components/Profile/Profile.js) | Authenticated profile display name update via `PUT /api/auth/update` |

## Commands

- `npm start`: start local Vite dev server on port `9000`
- `npm run build`: produce production bundle in `dist/`
- `npm test`: run all `16` Vitest + React Testing Library UI tests
