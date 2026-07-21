import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { articleHref, visibleArticles } from '@/lib/articles';

export async function GET(context) {
  const articles = visibleArticles(await getCollection('articles'));
  return rss({
    title: 'Papper — лаборатория «Лося в проде»',
    description: 'Статьи, рабочие заметки и интерактивные эксперименты.',
    site: context.site,
    items: articles.map((article) => ({
      title: article.data.title,
      description: article.data.description,
      pubDate: article.data.publishedAt,
      link: articleHref(article),
      categories: [article.data.category, ...article.data.tags],
    })),
  });
}
