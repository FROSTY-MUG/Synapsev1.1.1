import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { Pinecone } from '@pinecone-database/pinecone';

export async function POST(req: Request) {
  try {
    const { documents, collectionName } = await req.json();

    if (!documents || !Array.isArray(documents) || documents.length === 0) {
      return NextResponse.json({ error: 'No documents provided' }, { status: 400 });
    }

    if (!process.env.NEXT_PUBLIC_GEMINI_API_KEY) {
      return NextResponse.json({ error: 'Gemini API key is missing' }, { status: 500 });
    }

    if (!process.env.PINECONE_API_KEY || !process.env.PINECONE_INDEX) {
      return NextResponse.json({ error: 'Pinecone API key or Index name is missing' }, { status: 500 });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });
    const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
    const index = pc.index(process.env.PINECONE_INDEX);

    const vectors = [];

    for (const doc of documents) {
      // Create a text representation of the document for embedding
      const textToEmbed = JSON.stringify(doc.data);
      
      const response = await ai.models.embedContent({
        model: 'text-embedding-004',
        contents: textToEmbed,
      });

      if (response.embeddings && response.embeddings.length > 0) {
        vectors.push({
          id: doc.id,
          values: response.embeddings[0].values,
          metadata: {
            collection: collectionName,
            ...doc.data, // Be careful with large metadata, Pinecone has limits (40KB per vector)
          },
        });
      }
    }

    // Upsert to Pinecone in batches of 100
    const batchSize = 100;
    for (let i = 0; i < vectors.length; i += batchSize) {
      const batch = vectors.slice(i, i + batchSize);
      await index.upsert({ records: batch });
    }

    return NextResponse.json({ success: true, count: vectors.length });
  } catch (error: any) {
    console.error('Vectorization error:', error);
    return NextResponse.json({ error: error.message || 'Failed to vectorize' }, { status: 500 });
  }
}
