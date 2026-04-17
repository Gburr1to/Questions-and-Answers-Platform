# Assignment 3: Questions and Answers Platform

A simple web application (similar to Stack Overflow) that allows posting questions, commenting, and rating answers.

## Features

- **Users:** Registration, login, profile editing, and profile picture uploads.
- **Questions:** Posting questions, viewing the list of questions, view counting, and "hot" question tags.
- **Comments:** Adding comments, nested replies to comments.
- **Interaction:** Upvoting/downvoting comments and the ability for the question author to select an "accepted" answer.

## Technologies

- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose)
- **Frontend:** Handlebars (HBS) with custom Vanilla CSS
- **Authentication:** Express-session
- **File handling:** Multer (for image uploads)

## Installation and Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. **Configure your MongoDB connection:**
   For security reasons, you must provide your own MongoDB connection string. Open `app.js` and update the `mongoDB` variable:
   ```javascript
   // app.js (line 10)
   var mongoDB = "mongodb+srv://<username>:<password>@cluster.mongodb.net/project";
   ```

3. Run the application:
   ```bash
   npm start
   ```

4. The application is available at: `http://localhost:3000`
