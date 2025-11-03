
import { useState, useCallback } from 'react';

// pdf.js is loaded from CDN, we need to declare its presence
declare const pdfjsLib: any;

export const usePdfProcessor = () => {
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [progress, setProgress] = useState<number>(0);
    const [error, setError] = useState<string>('');

    const processPdf = useCallback(async (file: File): Promise<string | null> => {
        if (!file || file.type !== 'application/pdf') {
            setError('Please select a valid PDF file.');
            return null;
        }

        setIsLoading(true);
        setProgress(0);
        setError('');

        try {
            // Set worker source for pdf.js
            pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.3.136/pdf.worker.min.mjs`;

            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
            const numPages = pdf.numPages;
            let fullText = '';

            for (let i = 1; i <= numPages; i++) {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                const pageText = textContent.items.map((item: any) => item.str).join(' ');
                fullText += pageText + '\n\n';
                setProgress(Math.round((i / numPages) * 100));
            }

            setIsLoading(false);
            return fullText;

        } catch (e: any) {
            console.error('Error processing PDF:', e);
            setError(`Failed to process PDF: ${e.message}. The file might be corrupted or protected.`);
            setIsLoading(false);
            return null;
        }
    }, []);

    return { processPdf, isLoading, progress, error };
};
