# Perch | CSE343 Lab 10

A small public campus board inspired by the Mini Twitter posts API. Anyone with access can edit or delete any post. Use sample data only.

## Local launch
From the root with Docker running:

    docker build -t perch-api .
    docker run -p 5000:5000 perch-api

Visit http://localhost:5000/api/health for {"status":"ok"}. Stop with Ctrl+C. Standalone mode exposes health and returns 503 for database requests without MONGO_URI.

    docker compose up --build

Visit http://localhost:3000 and publish a post. Refresh to verify data. Stop with docker compose down. The named MongoDB volume persists.

Without Docker use Node 22 and MongoDB. In PowerShell run npm ci, npm test, then:

    $env:MONGO_URI="mongodb://127.0.0.1:27017/perch"
    $env:PORT="5000"
    npm start

In another terminal run:

    cd frontend
    npm ci
    npm start

The frontend forwards /api to API_URL (default http://localhost:5000). Backend routes include GET /api/health, GET and POST /api/posts, GET, PUT and DELETE /api/posts/:id and POST /api/posts/:id/like. Send JSON title and content for POST and PUT.

## GitHub and Railway
Create an empty GitHub repository. From the extracted folder (including .github) run:

    git init -b main
    git add .
    git commit -m "Build Perch API, React board and CI"
    git remote add origin https://github.com/OWNER/REPOSITORY.git
    git push -u origin main

Replace OWNER/REPOSITORY first. Check Actions > CI. In Railway create a project with MongoDB and connect the repo on main as the backend, root directory /. Set MONGO_URI using the MongoDB service's MONGO_URL reference (e.g. ${{MongoDB.MONGO_URL}}). Railway supplies PORT. Generate a public domain, set /api/health as health check and enable Wait for CI in service settings. Check the public health URL and /api/posts.

For the bonus add the same repo as a second service, root /frontend, API_URL set to the full HTTPS backend origin. Generate its domain and enable Wait for CI.

## Demonstrate the gate
Record the active backend deployment. Change toBe(200) to toBe(503) in app.test.js and run npm test. Commit and push that change to main. Capture the failed Actions job with its commit, then confirm the Railway deployment was skipped and the previous version is still active. Restore toBe(200), run npm test, commit and push. Capture the green job including both Docker builds and confirm the matching Railway deployment. Include the actual URLs and screenshots in the report. Never commit database credentials.
