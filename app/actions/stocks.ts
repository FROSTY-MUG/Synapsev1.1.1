'use server';

import axios from 'axios';
import { z } from 'zod';

const API_KEY = process.env.FINNHUB_API_KEY;
const BASE_URL = 'https://finnhub.io/api/v1';

const symbolSchema = z.string().trim().min(1).max(16).regex(/^[A-Za-z0-9.:-]+$/);

export async function getStockPrice(symbol: string) {
  try {
    const parsed = symbolSchema.safeParse(symbol);
    if (!parsed.success) return null;
    if (!API_KEY) {
      return null;
    }
    const response = await axios.get(`${BASE_URL}/quote`, {
      params: {
        symbol: parsed.data,
        token: API_KEY,
      },
      timeout: 8000,
    });

    const quote = response.data;
    if (!quote || quote.c === 0) return null;

    return {
      symbol,
      price: quote.c,
      change: quote.dp,
    };
  } catch (error) {
    console.error('Error fetching stock price:', error);
    return null;
  }
}
