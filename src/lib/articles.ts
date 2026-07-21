import type { CollectionEntry } from 'astro:content';

export type Article = CollectionEntry<'articles'>;

export const visibleArticles = (articles: Article[]) =>
  articles
    .filter((article) => article.data.status === 'published')
    .sort((a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf());

export const articleSlug = (article: Article) =>
  article.id.replace(/\.(md|mdx)$/i, '');

export const articleHref = (article: Article) =>
  `/articles/${articleSlug(article)}/`;

export const formatDate = (date: Date) =>
  new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);

export const readingTime = (body = '') => {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
};

export const slugify = (value: string) =>
  value
    .trim()
    .toLocaleLowerCase('ru-RU')
    .replace(/ё/g, 'е')
    .replace(/[^a-zа-я0-9]+/gi, '-')
    .replace(/(^-|-$)/g, '');
