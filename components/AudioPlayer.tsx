
import React, { useEffect, useRef, useCallback } from 'react';
import type { Book } from '../types';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import { updatePosition } from '../services/db';
import PlayIcon from './icons/PlayIcon';
import PauseIcon from './icons/PauseIcon';

interface AudioPlayerProps {
  book: Book;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ book }) => {
  const contentRef = useRef<HTMLDivElement>(null);

  const handlePositionChange = useCallback((position: number) => {
    updatePosition(position).catch(e => console.error("Failed to update position in DB", e));
  }, []);

  const {
    play,
    pause,
    isSpeaking,
    isPaused,
    currentSentenceIndex,
    totalSentences,
    playbackRate,
    setPlaybackRate,
  } = useTextToSpeech(book.text, book.position, handlePositionChange);

  // Split text for rendering
  const sentences = book.text.match(/[^.!?]+[.!?]+(\s|$)/g) || [book.text];
  
  useEffect(() => {
    const currentSentenceElement = document.getElementById(`sentence-${currentSentenceIndex}`);
    if (currentSentenceElement && contentRef.current) {
        currentSentenceElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [currentSentenceIndex]);

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-gray-300">
      <header className="flex-shrink-0 bg-gray-800 p-4 shadow-md z-10">
        <h1 className="text-xl font-bold truncate text-white">{book.name}</h1>
      </header>
      
      <div ref={contentRef} className="flex-grow overflow-y-auto p-4 md:p-8 text-lg leading-relaxed scroll-smooth">
        {sentences.map((sentence, index) => (
          <span 
            key={index} 
            id={`sentence-${index}`}
            className={`${index === currentSentenceIndex && isSpeaking ? 'bg-blue-900/50 text-white rounded' : ''} transition-colors duration-300`}
          >
            {sentence}
          </span>
        ))}
      </div>

      <footer className="flex-shrink-0 bg-gray-800/80 backdrop-blur-sm p-4 sticky bottom-0">
        <div className="w-full bg-gray-700 rounded-full h-2 mb-4">
          <div 
            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${totalSentences > 0 ? (currentSentenceIndex / totalSentences) * 100 : 0}%` }}
          ></div>
        </div>
        <div className="flex items-center justify-center space-x-6">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium">Speed:</span>
            {[1, 1.25, 1.5, 1.75, 2].map(rate => (
              <button 
                key={rate}
                onClick={() => setPlaybackRate(rate)}
                className={`w-10 h-10 flex items-center justify-center rounded-full text-sm font-bold transition ${playbackRate === rate ? 'bg-blue-500 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}
              >
                {rate}x
              </button>
            ))}
          </div>

          <button 
            onClick={isSpeaking && !isPaused ? pause : play}
            className="bg-blue-500 hover:bg-blue-600 text-white rounded-full w-16 h-16 flex items-center justify-center shadow-lg transition-transform transform hover:scale-110"
            aria-label={isSpeaking && !isPaused ? "Pause" : "Play"}
          >
            {isSpeaking && !isPaused ? <PauseIcon /> : <PlayIcon />}
          </button>
          
          <div className="text-sm w-24 text-center">
            Sentence {currentSentenceIndex + 1} / {totalSentences}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AudioPlayer;
