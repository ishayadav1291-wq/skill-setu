import type { ApiRequest, ApiResponse } from '../_lib/http.js';
import { exportStatesCsv } from '../_lib/pmkvyData.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const csv = exportStatesCsv();
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="PMKVY_SkillSetu_State_Analytics.csv"'
    );
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    res.status(200).send(csv);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate CSV export';
    res.status(500).json({ error: message });
  }
}
