(function() {
    console.log("YouTube Now Playing Content Script Loaded.");

    let port = chrome.runtime.connect({ name: "youtube-info-port" });
    let currentVideoTitle = ''; // Keep track of the last known title to avoid redundant updates
    let currentChannelName = ''; // Keep track of the last known channel name

    port.onDisconnect.addListener(() => {
        console.warn("Port disconnected. This content script instance might be unloaded soon.");
        // No explicit reconnect here; a new content script instance will be injected on navigation
        // and establish its own port.
    });

    function isYouTubeWatchPage() {
        return window.location.pathname.startsWith('/watch');
    }

    function getVideoInfo() {
        let videoTitle = 'Not Found';
        let channelName = 'Not Found';

        if (!isYouTubeWatchPage()) {
            // console.log("Not on a YouTube watch page. Skipping video info extraction."); // Too verbose
            return { videoTitle: 'Not on video page', channelName: 'Not on video page' };
        }

        // Try primary selector for video title
        const titleElement = document.querySelector('h1.ytd-watch-metadata #title');
        if (titleElement) {
            videoTitle = titleElement.textContent.trim();
        } else {
            // Fallback to more specific selector if primary fails
            const fallbackTitleElement = document.querySelector('h1.ytd-watch-metadata #title yt-formatted-string');
            if (fallbackTitleElement) {
                videoTitle = fallbackTitleElement.textContent.trim();
            } else {
                // Fallback to document.title if no DOM element is found
                if (document.title && document.title.includes(' - YouTube')) {
                    videoTitle = document.title.replace(' - YouTube', '').trim();
                    // console.log("Using document.title as fallback for video title:", videoTitle); // Too verbose
                }
            }
        }

        // Selector for channel name on watch page
        const channelElement = document.querySelector('#owner-sub-count #channel-name a');
        if (channelElement) {
            channelName = channelElement.textContent.trim();
        } else {
            // Fallback for channel name if not found in the primary selector (e.g., on some playlist views)
            const channelElementAlt = document.querySelector('ytd-video-owner-renderer #channel-name a');
            if (channelElementAlt) {
                channelName = channelElementAlt.textContent.trim();
            }
        }

        return { videoTitle, channelName };
    }

    function sendVideoInfoToBackgroundWithPolling() {
        const info = getVideoInfo();

        // Only send if the title or channel name has changed
        if (info.videoTitle !== currentVideoTitle || info.channelName !== currentChannelName) {
            console.log("Detected change. Attempting to send video info to background via port:", info);
            if (port && port.name === "youtube-info-port") {
                try {
                    port.postMessage({ type: "youtubeVideoInfo", data: info });
                    console.log("Sent video info to background via port.");
                    currentVideoTitle = info.videoTitle; // Update last known title
                    currentChannelName = info.channelName; // Update last known channel name
                } catch (e) {
                    console.error("Error posting message to background script:", e);
                }
            } else {
                console.warn("Port not connected or invalid. Will retry polling.");
            }
        } else {
            // console.log("No change in video info. Skipping send."); // Too verbose
        }

        // Continue polling every 1 second
        setTimeout(sendVideoInfoToBackgroundWithPolling, 1000);
    }

    // Start polling when the script loads
    sendVideoInfoToBackgroundWithPolling();

    // No yt-navigate-finish listener needed, as polling handles continuous updates
    // and new content script instances will start their own polling.

})();