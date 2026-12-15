import { getCollection, type CollectionEntry } from 'astro:content';

export type Note = CollectionEntry<'notes'>;
export const url = (id: string) => '/' + id.replace(/\/index$/, '') + '/';
export async function library() {
  const notes = (await getCollection('notes')).sort(
    (a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title, 'ko'),
  );
  const topics = notes.filter((n) => n.id.endsWith('/index'));
  const lessons = (id: string) =>
    notes.filter((n) => n.id.split('/')[0] === id.split('/')[0] && !n.id.endsWith('/index'));
  return { notes, topics, lessons };
}
