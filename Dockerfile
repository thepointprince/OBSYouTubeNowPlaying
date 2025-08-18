# Use the official Python 3.12 slim image as the base
FROM python:3.12-slim

# Set the working directory inside the container
WORKDIR /app

# Copy the requirements file into the container
COPY requirements.txt .

# Install the Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy the WebSocket server script and data file into the container
COPY youtube_websocket_server.py .
COPY youtube_data.json .
COPY youtube_config.json .

# Expose the port that the WebSocket server will listen on
EXPOSE 8765

# Command to run the WebSocket server when the container starts
CMD ["python", "youtube_websocket_server.py"]