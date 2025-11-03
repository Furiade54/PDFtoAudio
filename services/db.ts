
import type { Dexie } from 'dexie';
import type { Book } from '../types';

// This file assumes Dexie is loaded from a CDN and available on the window object.
declare global {
    interface Window {
        Dexie: typeof Dexie;
    }
}

const db = new window.Dexie('PdfAudiobookDB') as Dexie & {
    books: Dexie.Table<Book, number>;
};

db.version(1).stores({
  books: 'id, name, text, position'
});

export const saveBook = async (book: Book): Promise<void> => {
  await db.books.put(book);
};

export const getBook = async (): Promise<Book | undefined> => {
  return await db.books.get(1);
};

export const updatePosition = async (position: number): Promise<void> => {
  await db.books.update(1, { position });
};

export const clearBook = async (): Promise<void> => {
    await db.books.clear();
}

export default db;
