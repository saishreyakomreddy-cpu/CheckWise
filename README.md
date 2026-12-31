# CheckWise

CheckWise helps chess players review their Chess.com games move by move. The dashboard shows ratings and results, while the analysis board lets you replay a game, compare Stockfish suggestions and follow changes in the evaluation graph.

## Firebase edition

| Component | Purpose |
| --- | --- |
| React and Tailwind CSS | Dashboard, game history, interactive board and settings |
| Spring Boot and Java 20 | Chess.com API requests and game analysis |
| Firebase Authentication and Firestore | Sign-in, player profiles, preferences and saved analyses |
| Stockfish 17 and Gemini | Position evaluation and AI move explanations |

## Skills demonstrated

- **Frontend development** — Build reusable React components, manage protected routes and visualize ratings and position evaluations.
- **Backend development** — Connect Spring Boot REST endpoints to Chess.com and run a local Stockfish process.
- **Authentication and storage** — Use Firebase Authentication for sign-in and Firestore for profiles, settings and game reviews.
- **Chess analysis** — Parse PGN, replay moves and display engine evaluations alongside AI explanations.

## Packages and dependencies

| Manifest | Main packages |
| --- | --- |
| [Frontend · npm](frontend/package.json) | React, React Router, Axios, Firebase, chess.js, react-chessboard, pgn-parser, Recharts, Lucide React and Tailwind CSS |
| [Backend · Gradle](backend/build.gradle) | Spring Boot Web, Spring Security, Firebase Admin, chesslib, spring-dotenv and Lombok |

The [npm lockfile](frontend/package-lock.json) records resolved frontend versions. The [GitHub Packages registry](https://github.com/users/saishreyakomreddy-cpu/packages?repo_name=CheckWise) lists separately published packages. You can run CheckWise directly from source.

## Run on Windows

1. Clone this repository or extract the source archive, then open the folder containing `start.cmd` in VS Code.
2. Install JDK 20 and Node.js 20 or newer with npm. Set `JAVA_HOME` to the JDK folder.
3. Copy `frontend/.env.example` to `frontend/.env` and `backend/.env.example` to `backend/.env`.
4. In your own Firebase project, enable email/password authentication and Firestore. Fill in the frontend web configuration. Point `FIREBASE_PRIVATE_KEY_PATH` in the backend settings to a service account JSON file from the same project, stored outside the repository. Review Firestore access rules before using real data.
5. For full analysis, set `STOCKFISH_PATH` to the engine executable and configure `GEMINI_API_KEY` and a supported `GEMINI_API_URL` in the backend settings.
6. Double-click `start.cmd`. Keep both terminal windows open. The first launch downloads dependencies.

Open [CheckWise](http://localhost:3000) once React and the [backend](http://localhost:8080) are running.

## Review a game

Register or sign in, open the profile menu and enter your Chess.com username. Select **My Games** and choose a completed game from the current month. Use the board controls to step through moves. You can adjust engine depth and board colors in **Settings**.

If the game list is empty, check the username, the current month's public game history and the Firebase project used by both services. The app reads the top-level `chessUsername` field from the signed-in player's profile in `users`.

## Credentials

Keep local environment files, service account keys and API keys private. Only the configuration templates belong in source control.

## License

[MIT](LICENSE). Third-party components retain their respective licenses.
