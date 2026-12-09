# How I used Code0

## 1. Understanding the project structure
- **What I asked Code0:** Explain the full data flow when a logged-in user opens the Dashboard, from `Dashboard.jsx` to the Mongoose query, and how the server makes sure a user only sees their own applications.
- **How it helped:** In about a minute it traced the whole path with file and line references: the 300 ms debounced parallel calls in `Dashboard.jsx`, the Axios interceptor adding `Authorization: Bearer <token>`, the Vite `/api` proxy to port 5000, `protect` running before every application route, and the controller building `filter = { user: req.user._id }` for both `find()` and `countDocuments()`, plus `$match` on the stats aggregation.
- **What I verified myself:** I opened each file it cited (`client.js`, `vite.config.js`, `app.js`, `applicationRoutes.js`, `auth.js`, `applicationController.js`, `Application.js`) and checked the lines matched. I confirmed in the browser Network tab that the requests carry the Bearer header, and that calling `/api/applications` without a token returns 401.
- **Outcome:** I can explain the request flow end to end. Key takeaway: the owner id comes from the verified JWT, never from request parameters, so client filters can't reach another user's records.

## 2. Building an API feature
- **What I asked Code0:**
- **How it helped:**
- **What I verified myself:**
- **Outcome:**

## 3. Debugging
- **What I asked Code0:**
- **How it helped:**
- **What I verified myself:**
- **Outcome:**

## 4. Writing or improving tests
- **What I asked Code0:**
- **How it helped:**
- **What I verified myself:**
- **Outcome:**

## 5. Refactoring
- **What I asked Code0:**
- **How it helped:**
- **What I verified myself:**
- **Outcome:**