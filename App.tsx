
import React, { useState, useEffect, useCallback } from 'react';
import AudioPlayer from './components/AudioPlayer';
import DbDiagnostics from './components/DbDiagnostics';
import FileUpload from './components/FileUpload';
import Spinner from './components/Spinner';
import { getBook, saveBook, clearBook } from './services/db';
import type { Book } from './types';
import ResetIcon from './components/icons/ResetIcon';

const App: React.FC = () => {
  const [book, setBook] = useState<Book | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const loadBook = async () => {
      try {
        const savedBook = await getBook();
        if (savedBook) {
          setBook(savedBook);
        }
      } catch (e) {
        console.error("Failed to load book from DB", e);
        setError("Could not load saved data. Your browser might be in private mode or have storage disabled.");
      } finally {
        setIsLoading(false);
      }
    };
    loadBook();
  }, []);

  const handlePdfProcessed = useCallback(async (name: string, text: string) => {
    setIsLoading(true);
    try {
      await clearBook(); // Clear any old book first
      const newBook: Book = { id: 1, name, text, position: 0 };
      await saveBook(newBook);
      setBook(newBook);
    } catch (e) {
      console.error("Failed to save book to DB", e);
      setError("Could not save the processed PDF. Your browser might be in private mode or have storage disabled.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleReset = useCallback(async () => {
    if (window.confirm("Are you sure you want to remove the current book and upload a new one?")) {
      try {
        await clearBook();
        setBook(null);
        setError('');
      } catch (e) {
        console.error("Failed to clear book from DB", e);
        setError("Could not remove the book. Please try again.");
      }
    }
  }, []);


  const renderContent = () => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('debug') === 'db') {
      return <DbDiagnostics />;
    }
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center h-screen bg-gray-900">
          <Spinner />
          <p className="mt-4 text-lg text-gray-400">Loading your audiobook...</p>
        </div>
      );
    }

    if (error) {
       return (
        <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-center p-4">
            <p className="text-lg text-red-400">{error}</p>
        </div>
       )
    }

    if (book) {
      return (
        <>
          <AudioPlayer book={book} />
          <button 
            onClick={handleReset}
            className="fixed bottom-4 right-4 bg-red-600 hover:bg-red-700 text-white font-bold p-3 rounded-full shadow-lg transition-transform transform hover:scale-110 z-50"
            aria-label="Load new PDF"
            title="Load new PDF"
          >
            <ResetIcon />
          </button>
        </>
      );
    }

    return <FileUpload onPdfProcessed={handlePdfProcessed} />;
  };

  return (
    <main className="min-h-screen bg-gray-900 text-gray-200 font-sans">
      {renderContent()}
    </main>
  );
};

export default App;
