import asyncio
import websockets
import json
import os
import logging

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

# Path to the JSON file that OBS will read
YOUTUBE_DATA_FILE = 'youtube_data.json'

async def handler(websocket, *args, **kwargs): # Modified signature to capture all arguments
    logging.info(f"Client connected from {websocket.remote_address}")
    logging.info(f"Handler received args: {args}, kwargs: {kwargs}") # Log received arguments
    try:
        async for message in websocket:
            logging.info(f"Received message: {message}")
            try:
                data = json.loads(message)
                if "videoTitle" in data and "channelName" in data:
                    # Update the local JSON file
                    with open(YOUTUBE_DATA_FILE, 'w', encoding='utf-8') as f:
                        json.dump(data, f, ensure_ascii=False, indent=2)
                    logging.info(f"Updated {YOUTUBE_DATA_FILE} with: {data}")
                else:
                    logging.warning("Received data does not contain expected 'videoTitle' or 'channelName'.")
            except json.JSONDecodeError:
                logging.error(f"Received non-JSON message: {message}")
            except Exception as e:
                logging.error(f"Error processing message or writing to file: {e}")
    except websockets.exceptions.ConnectionClosedOK:
        logging.info(f"Client disconnected from {websocket.remote_address} gracefully.")
    except websockets.exceptions.ConnectionClosedError as e:
        logging.error(f"Client disconnected from {websocket.remote_address} with error: {e}")
    except Exception as e:
        logging.critical(f"An unexpected error occurred in handler: {e}", exc_info=True)
    finally:
        logging.info(f"Client {websocket.remote_address} disconnected.")

async def main():
    # Ensure youtube_data.json exists with default content if not present
    if not os.path.exists(YOUTUBE_DATA_FILE):
        logging.info(f"Creating initial {YOUTUBE_DATA_FILE}...")
        with open(YOUTUBE_DATA_FILE, 'w', encoding='utf-8') as f:
            json.dump({"videoTitle": "No video playing", "channelName": "No channel info"}, f, ensure_ascii=False, indent=2)

    # Start the WebSocket server
    # Binding to 0.0.0.0 makes it accessible from all network interfaces
    # The port 8765 must match the one in chrome_extension/background.js
    host = "0.0.0.0"
    port = 8765
    logging.info(f"Starting WebSocket server on ws://{host}:{port}")
    try:
        async with websockets.serve(handler, host, port):
            await asyncio.Future()  # Run forever
    except OSError as e:
        logging.critical(f"Failed to start server on {host}:{port}. Is the port already in use? Error: {e}")
    except Exception as e:
        logging.critical(f"An unexpected error occurred during server startup: {e}", exc_info=True)


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        logging.info("\nServer stopped by user.")
    except Exception as e:
        logging.critical(f"Server error during asyncio.run: {e}", exc_info=True)