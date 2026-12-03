import { query } from '../storage/postgres';

export interface AnalyticsMetric {
  metric_name: string;
  value: number;
  timestamp: string;
  dimensions: Record<string, string>;
}

const ALLOWED_DIMENSIONS = new Set([
  'category',
  'vendor',
  'status',
  'type',
  'currency',
  'org_id',
]);

export class AnalyticsLayer {
  /**
   * Simulates a columnar query by using specific Postgres optimizations
   * or potentially routing to a data warehouse like Snowflake/BigQuery.
   */
  async getAggregatedSpend(dimension: string, timeframe: 'day' | 'month' | 'year'): Promise<any[]> {
    if (!ALLOWED_DIMENSIONS.has(dimension)) {
      throw new Error(`Invalid analytics dimension: ${dimension}`);
    }
    const timeFormat = timeframe === 'day' ? 'YYYY-MM-DD' : timeframe === 'month' ? 'YYYY-MM' : 'YYYY';
    
    const sql = `
      SELECT 
        TO_CHAR(date, $1) as period,
        "${dimension}",
        SUM(amount) as total_spend,
        COUNT(*) as transaction_count
      FROM transactions
      GROUP BY period, "${dimension}"
      ORDER BY period DESC
    `;

    try {
      const result = await query(sql, [timeFormat]);
      return result.rows;
    } catch (error) {
      console.error('Analytics Query Error:', error);
      throw error;
    }
  }

  async syncToWarehouse(data: any[], table: string): Promise<void> {
    // This would typically use a Snowflake/BigQuery SDK
    console.log(`Syncing ${data.length} records to warehouse table: ${table}`);
    
    // For now, we'll just log the operation
    // In a real implementation, we'd use:
    // const bigquery = new BigQuery();
    // await bigquery.dataset('synapse').table(table).insert(data);
  }
}

export const analytics = new AnalyticsLayer();
