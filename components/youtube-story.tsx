'use client';

import { useState } from 'react';
import { Play } from 'lucide-react';

const VIDEO_ID = 'IYHtdbKE2-U';

export function YouTubeStory() {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="story-video-shell">
      {playing ? (
        <iframe
          className="story-video-frame"
          src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0`}
          title="Why CapitalSense?"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <button
          className="story-video-poster"
          type="button"
          onClick={() => setPlaying(true)}
          aria-label="Play Why CapitalSense on YouTube"
        >
          <img
            src="/media/home/borrowed-conviction-video.jpg"
            alt="Nitin and Manoj speaking on the phone in the CapitalSense story"
            width="1280"
            height="720"
            loading="lazy"
          />
          <span className="story-video-shade" aria-hidden="true" />
          <span className="story-play" aria-hidden="true"><Play size={29} fill="currentColor" /></span>
          <span className="story-watch-label">Watch the story</span>
        </button>
      )}
    </div>
  );
}
