# Midnight Drift & Drag 3D — Online Multiplayer

This folder contains the complete **Node.js + WebSocket** multiplayer server and 3D browser client so you and a friend on different devices can race from anywhere.

## Run Locally
1. Install Node.js (v18+).
2. Open a terminal in this folder and run:
   ```bash
   npm install
   npm start
   ```
3. Open `http://localhost:3000` in your browser.

## Play From Anywhere With a Friend
Deploy this folder to any free Node.js host (such as **Render**, **Railway**, or **Glitch**) with start command `npm start`:
1. Open the deployed `https://...` URL on your device and click **Create Online Room** to get a 4-letter Room Code.
2. Send the link and Room Code to your friend.
3. Your friend opens the same link, types the Room Code, and clicks **Join Room**—you will both race live in the same 3D city!
