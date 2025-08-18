# OBSYouTubeNowPlaying
A Chrome extension + local WebSocket server (Python-based) that streams the **title** and **channel name** of the currently playing YouTube video to OBS in real-time.  
Runs in a self-contained **Docker container** — no need to manually install Python, pip, or websockets.

Perfect for streamers who want a live “Now Playing” overlay without relying on the YouTube API or manual updates.

---

## Features
- Real-time updates of video title and channel name
- Works with playlists and single videos
- Local WebSocket connection to avoid API rate limits
- Built-in health check to maintain connection during long playback
- Runs fully isolated in Docker — no Python setup required on your host machine
- Simple OBS integration via text or browser source

---

## Requirements
- [Google Chrome](https://www.google.com/chrome/) or any Chromium-based browser
- [Docker](https://www.docker.com/) installed and running
- [OBS Studio](https://obsproject.com/)
- Basic knowledge of adding text or browser sources in OBS

---

## Installation

### 1. Clone or Download the Repository
```bash
git clone https://github.com/thepointprince/OBSYouTubeNowPlaying.git
cd OBSYouTubeNowPlaying

```

### 2. Build the Docker Image

Open your terminal and enter:
```bash
docker build -t youtube-obs-server .
```

### 3. Run the Docker container
```bash
docker run -d -p 8765:8765 --name youtube-obs-server-instance youtube-obs-server
```

-d: Runs the container in detached mode (in the background).
-p 8765:8765: Maps port 8765 on your host machine to port 8765 inside the container.
--name youtube-obs-server-instance: Assigns a name to your container instance for easy management.
youtube-obs-server: The name of the image to run.
To view logs from the running container: docker logs -f youtube-obs-server-instance
To stop the container: docker stop youtube-obs-server-instance
To remove the container: docker rm youtube-obs-server-instance
To remove the image: docker rmi youtube-obs-server

### 4. Set up OBS Browser Source

Open OBS Studio.
In the "Sources" dock, click the + button to add a new source.
Select "Browser".
In the "Create/Select Source" dialog, choose "Create new" and give it a name (e.g., "YouTube Now Playing"). Click "OK".
In the "Properties for 'YouTube Now Playing'" window:
Check "Local file".
Click "Browse" and navigate to the directory where these files are saved (/home/pointprince/asdf). Select youtube_display.html.
Set the "Width" and "Height" as desired (e.g., 400x100, or adjust based on your layout needs).
Ensure "Refresh browser when scene becomes active" is checked.
Click "OK".

Now, when you play a YouTube video or navigate through a playlist in your Chrome browser (with the extension enabled) and the Docker container (or Python script) is running, the youtube_websocket_server.py will receive the video information, update youtube_data.json, and your OBS browser source will automatically display the current video title and channel name.


## Known Issues

Will break if YouTube changes its DOM structure
Only works with the YouTube tab active in Chrome
Localhost-only WebSocket by default

## Credits
Created by Pointprince
Inspired by "Now Playing" stream overlays for OBS

## Future Plans
20-minute timeout function from Websocket
Title scroll for longer YT video titles
Instructions for customizing style.css
