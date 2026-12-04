# evidence

Command outputs captured from real runs of this build, one file per item the course's final project asks for. Each text file holds the exact command and its full output. Login tokens are cut where the course says to cut them.

| File | What it shows |
|---|---|
| [`inserted_items.txt`](inserted_items.txt) | The seed script inserting the 16 gifts |
| [`mongosh_validation.txt`](mongosh_validation.txt) | The four databases, the `gifts` collection, the count of 16 and gift 429 |
| [`mainpage.txt`](mainpage.txt) | `GET /api/gifts` returning all 16 gifts |
| [`item_detail.txt`](item_detail.txt) | `GET /api/gifts/424` returning the Dining Table |
| [`search_item.txt`](search_item.txt) | The course's search (Office, Older, up to 6 years) returning 3 gifts |
| [`register.txt`](register.txt) | Registering a user (token cut), then the 400 for the same email again |
| [`login.txt`](login.txt) | Logging in (token cut), then the same 401 for a wrong password and for an unknown email |
| [`sentiment.txt`](sentiment.txt) | One positive, one neutral and one negative sentence scored, the course's `?sentence=` form, and the 400 for no sentence |

A manifest mapping every rubric task to its file and commit is added when the back end is complete.
