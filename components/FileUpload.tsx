
import React, { useState, useCallback } from 'react';
import { usePdfProcessor } from '../hooks/usePdfProcessor';
import Spinner from './Spinner';

interface FileUploadProps {
  onPdfProcessed: (name: string, text: string) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onPdfProcessed }) => {
  const [isDragging, setIsDragging] = useState(false);
  const { processPdf, isLoading, progress, error } = usePdfProcessor();

  const handleFile = useCallback(async (file: File | null) => {
    if (file) {
      const text = await processPdf(file);
      if (text) {
        onPdfProcessed(file.name, text);
      }
    }
  }, [processPdf, onPdfProcessed]);

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-900">
        <Spinner />
        <p className="mt-4 text-lg text-gray-400">Processing your PDF...</p>
        <div className="w-1/2 mt-4 bg-gray-700 rounded-full h-4">
          <div 
            className="bg-blue-500 h-4 rounded-full transition-all duration-300" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <p className="mt-2 text-sm text-gray-300">{progress}% complete</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-900 p-4">
        <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">PDF to Audiobook</h1>
            <p className="text-lg text-gray-400">Turn any PDF into an audiobook, right in your browser. Works offline.</p>
        </div>
      <div 
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`w-full max-w-2xl p-10 border-4 border-dashed rounded-lg transition-colors ${isDragging ? 'border-blue-500 bg-gray-800' : 'border-gray-600 hover:border-gray-500'}`}
      >
        <input type="file" id="file-upload" className="hidden" accept=".pdf" onChange={handleFileChange} />
        <label htmlFor="file-upload" className="flex flex-col items-center justify-center cursor-pointer">
          <svg className="w-16 h-16 text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
          <p className="text-lg text-gray-400"><span className="font-semibold text-blue-400">Click to upload</span> or drag and drop</p>
          <p className="text-sm text-gray-500">PDF (up to 1000 pages)</p>
          <p className="mt-2 text-xs text-gray-600">All processing is done on your device. Your files are never sent to a server.</p>
        </label>
      </div>
      {error && <p className="mt-4 text-red-400">{error}</p>}
    </div>
  );
};

export default FileUpload;
