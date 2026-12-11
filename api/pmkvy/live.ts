import type { ApiRequest, ApiResponse } from '../_lib/http.js';
import { getQueryParam } from '../_lib/http.js';
import { getCombinedPmkvyPayload } from '../_lib/pmkvyData.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const forceRefresh = getQueryParam(req, 'refresh') === 'true';
    const data = await getCombinedPmkvyPayload(forceRefresh);
    res.setHeader('Cache-Control', forceRefresh ? 'no-store' : 's-maxage=300, stale-while-revalidate=600');
    res.status(200).json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch PMKVY dashboard data';
    res.status(500).json({ error: message });
  }
}
