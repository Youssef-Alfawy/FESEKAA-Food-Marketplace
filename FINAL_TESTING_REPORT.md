# FESEKAA – Final Testing Report

**Project:** FESEKAA – Food Ordering and Restaurant Discovery Web Application  
**Testing date:** 10 December 2026  
**Environment:** Windows 10, Node.js v26.15.0, npm 11.21.3, MongoDB Atlas

## 1. Overview

This report records the setup and runtime checks carried out on the FESEKAA project before submission. It distinguishes between checks that were completed successfully and areas that still need further testing. The report does not treat a successful server start as proof that every application feature has been fully tested.

## 2. Environment and Setup

| Item | Result | Notes |
|---|---|---|
| Windows environment | Passed | Project was run on Windows 10. |
| Node.js | Passed | Version `v26.15.0` detected. |
| npm | Passed | Version `11.21.3` detected. |
| Backend dependencies | Passed | `npm install` completed successfully. |
| Environment file | Passed | `backend/.env` was created from `.env.example`. |
| MongoDB connection | Passed | The backend connected successfully to the configured MongoDB Atlas database. |

The `.env` file contains local configuration and credentials. It should remain private and must not be committed to Git. The example file, `.env.example`, should be included in the submitted project instead.

## 3. Database Seeding

The database seeding command was run successfully:

```bash
npm run seed
```

The command connected to MongoDB and reported the following seeded data:

- 17 restaurants
- 78 meals
- 6 reviews

The seeding process completed without reporting an error.

## 4. Server and Frontend Startup

The backend was started using:

```bash
npm start
```

The terminal confirmed that MongoDB was connected and that the FESEKAA server was running at:

```text
http://localhost:5000
```

The application was then opened in a web browser at that address, and the frontend loaded.

## 5. Results Summary

| Test | Result |
|---|---|
| Install backend packages | Passed |
| Create backend environment file | Passed |
| Connect backend to MongoDB | Passed |
| Seed restaurant, meal, and review data | Passed |
| Start the Express server | Passed |
| Open the application in a browser | Passed |

## 6. Items Not Fully Verified

The checks above confirm that the project can be installed, connected to its database, seeded, and started in the tested environment. They do not constitute a complete end-to-end test of every feature.

The following checks should still be performed before final submission, if time and test accounts are available:

- Register a new user, sign in, refresh the page, and sign out.
- Browse restaurants and meals, and open their details pages directly.
- Add and remove favorites.
- Add items to the cart, change quantities, and remove items.
- Complete a test checkout and verify the resulting order in order history.
- Check order status updates and notifications.
- Submit a review and confirm that it appears correctly.
- Test the admin functions for creating, editing, and deleting restaurants and meals.
- Check the interface in both light and dark themes, and in English and Arabic.
- Check the layout at desktop and mobile screen sizes.

No result is claimed for these items in this report because a complete manual test of them was not recorded during the setup session.

## 7. Dependency Audit Note

During dependency installation, npm reported **5 vulnerabilities: 2 moderate and 3 critical**. This report does not apply `npm audit fix --force`, because forced upgrades can introduce breaking changes. Review the detailed output of `npm audit` and update dependencies carefully, then rerun the application checks.

## 8. Conclusion

The FESEKAA project was successfully installed and started on the tested Windows 10 environment. The backend connected to MongoDB Atlas, the seed script populated the database with the expected sample catalog, and the frontend loaded through the local server.

The core setup and startup checks passed. A full feature-by-feature regression test, responsive-layout review, and dependency-vulnerability review remain recommended before the final hand-in.
