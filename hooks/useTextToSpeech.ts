
import { useState, useEffect, useRef, useCallback } from 'react';

export const useTextToSpeech = (text: string, initialPosition: number, onPositionChange: (position: number) => void) => {
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [currentSentenceIndex, setCurrentSentenceIndex] = useState(initialPosition);
    const [playbackRate, setPlaybackRate] = useState(1);
    
    const sentencesRef = useRef<string[]>([]);
    const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

    useEffect(() => {
        // Split text into sentences. This is a simple regex and might not be perfect for all languages.
        const chunks = text.match(/[^.!?]+[.!?]+(\s|$)/g) || [text];
        sentencesRef.current = chunks.map(s => s.trim()).filter(s => s.length > 0);
        setCurrentSentenceIndex(initialPosition);
    }, [text, initialPosition]);

    const speak = useCallback((index: number) => {
        if (!window.speechSynthesis || index >= sentencesRef.current.length) {
            setIsSpeaking(false);
            return;
        }

        // Cancel any ongoing speech
        window.speechSynthesis.cancel();

        const sentence = sentencesRef.current[index];
        const utterance = new SpeechSynthesisUtterance(sentence);
        utterance.rate = playbackRate;
        utteranceRef.current = utterance;

        utterance.onstart = () => {
            setIsSpeaking(true);
            setIsPaused(false);
            setCurrentSentenceIndex(index);
            onPositionChange(index);
        };

        utterance.onend = () => {
            if (index + 1 < sentencesRef.current.length) {
                // Automatically play the next sentence
                speak(index + 1);
            } else {
                setIsSpeaking(false);
                setCurrentSentenceIndex(0); // Reset to beginning when done
                onPositionChange(0);
            }
        };
        
        utterance.onerror = (event) => {
            console.error("Speech synthesis error", event);
            setIsSpeaking(false);
        }

        window.speechSynthesis.speak(utterance);
    }, [playbackRate, onPositionChange]);
    
    const play = useCallback(() => {
        if (isPaused) {
            window.speechSynthesis.resume();
            setIsPaused(false);
            setIsSpeaking(true);
        } else {
            speak(currentSentenceIndex);
        }
    }, [isPaused, currentSentenceIndex, speak]);

    const pause = useCallback(() => {
        if (window.speechSynthesis.speaking && !isPaused) {
            window.speechSynthesis.pause();
            setIsPaused(true);
            setIsSpeaking(false);
        }
    }, [isPaused]);

    const stop = useCallback(() => {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        setIsPaused(false);
        setCurrentSentenceIndex(initialPosition);
        onPositionChange(initialPosition);
    }, [initialPosition, onPositionChange]);

    const changeRate = (rate: number) => {
        setPlaybackRate(rate);
        if (isSpeaking) {
            // To change rate mid-speech, we have to restart the current utterance
            const currentIndex = currentSentenceIndex;
            stop();
            speak(currentIndex);
        }
    };
    
    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (window.speechSynthesis) {
                window.speechSynthesis.cancel();
            }
        };
    }, []);

    // Workaround for a common bug where speech synthesis can get "stuck"
    useEffect(() => {
        const interval = setInterval(() => {
            if (window.speechSynthesis && !window.speechSynthesis.speaking && isSpeaking) {
                 // If our state says we should be speaking but the engine is not, it might be stuck.
                 // This is a simple recovery attempt. A better one might involve re-playing.
                 console.log("Speech synthesis watchdog: attempting to resume.");
                 window.speechSynthesis.resume();
            }
        }, 5000);

        return () => clearInterval(interval);
    }, [isSpeaking]);

    return {
        play,
        pause,
        stop,
        isSpeaking,
        isPaused,
        currentSentenceIndex,
        totalSentences: sentencesRef.current.length,
        playbackRate,
        setPlaybackRate: changeRate,
    };
};
