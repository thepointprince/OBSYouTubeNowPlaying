const WEBSOCKET_SERVER_URL = "ws://localhost:8765"; // Port for the local WebSocket server
let websocket;
const RECONNECT_DELAY_MS = 5000; // 5 seconds
const INITIAL_CONNECT_DELAY_MS = 3000; // Increased initial delay to 3 seconds
const HEARTBEAT_INTERVAL_MS = 30000; // Send heartbeat every 30 seconds

let heartbeatInterval;

function startHeartbeat() {
    if (heartbeatInterval) {
        clearInterval(heartbeatInterval);
    }
    heartbeatInterval = setInterval(() => {
        if (websocket && websocket.readyState === WebSocket.OPEN) {
            websocket.send(JSON.stringify({ type: "heartbeat" }));
            console.log("Sent WebSocket heartbeat.");
        }
    }, HEARTBEAT_INTERVAL_MS);
}

function stopHeartbeat() {
    if (heartbeatInterval) {
        clearInterval(heartbeatInterval);
        heartbeatInterval = null;
    }
}

function connectWebSocket() {
    if (websocket && (websocket.readyState === WebSocket.OPEN || websocket.readyState === WebSocket.CONNECTING)) {
        console.log("WebSocket already open or connecting. Skipping new connection attempt.");
        return;
    }

    console.log("Attempting to connect WebSocket to local server...");
    websocket = new WebSocket(WEBSOCKET_SERVER_URL);

    websocket.onopen = () => {
        console.log("WebSocket connected to local server.");
        startHeartbeat(); // Start heartbeat on successful connection
    };

    websocket.onmessage = (event) => {
        console.log("Message from server:", event.data);
    };

    websocket.onclose = (event) => {
        console.warn(`WebSocket disconnected: Code ${event.code}, Reason: ${event.reason}. Reconnecting in ${RECONNECT_DELAY_MS / 1000} seconds...`);
        stopHeartbeat(); // Stop heartbeat on disconnection
        setTimeout(connectWebSocket, RECONNECT_DELAY_MS); // Attempt to reconnect after delay
    };

    websocket.onerror = (error) => {
        console.error("WebSocket error:", error);
        // Do not close here, onclose will be called and handle reconnect
    };
}

// Initial WebSocket connection with a slight delay to allow server to start
setTimeout(connectWebSocket, INITIAL_CONNECT_DELAY_MS); // Use increased initial delay

// Listen for incoming connections from content scripts
chrome.runtime.onConnect.addListener((port) => {
    if (port.name === "youtube-info-port") {
        console.log("Content script connected via port.");

        port.onMessage.addListener((request) => {
            if (request.type === "youtubeVideoInfo") {
                console.log("Received video info from content script via port:", request.data);
                if (websocket && websocket.readyState === WebSocket.OPEN) {
                    websocket.send(JSON.stringify(request.data));
                    console.log("Sent video info to WebSocket server.");
                } else {
                    console.warn("WebSocket not open. Cannot send data. Attempting to reconnect...");
                    connectWebSocket(); // Try to reconnect if not open
                }
            }
        });

        port.onDisconnect.addListener(() => {
            console.log("Content script port disconnected.");
            // No need to explicitly close WebSocket here, it's managed by its own reconnect logic
        });
    }
});