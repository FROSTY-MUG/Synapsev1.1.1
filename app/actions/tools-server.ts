'use server';

import axios from 'axios';
import { z } from 'zod';

const newsQuerySchema = z.string().trim().min(1).max(200);

/**
 * Tool: Search News (World News API)
 */
export async function search_news(query: string) {
  try {
    const parsed = newsQuerySchema.safeParse(query);
    if (!parsed.success) {
      return { error: 'Invalid news search query.' };
    }

    const API_KEY = process.env.WORLD_NEWS_API_KEY;
    if (!API_KEY) {
      return { error: 'News API key is not configured.' };
    }

    const response = await axios.get('https://api.worldnewsapi.com/search-news', {
      params: {
        text: parsed.data,
        language: 'en',
        number: 5,
      },
      headers: {
        'x-api-key': API_KEY,
      },
      timeout: 8000,
    });

    return {
      query,
      articles: response.data.news.map((article: any) => ({
        title: article.title,
        url: article.url,
        summary: article.summary,
        sentiment: article.sentiment
      }))
    };
  } catch (error) {
    console.error("Error in search_news:", error);
    return { error: "Failed to fetch news." };
  }
}
