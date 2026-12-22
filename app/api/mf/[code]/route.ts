import { navHistory } from '../../../../cloudflare/nav-history.mjs';
import mapping from '../../../../config/fund-mfapi-map.json';

export async function GET(request: Request, context: {params: Promise<{code:string}>}) {
  return navHistory(request, (await context.params).code, mapping.funds);
}
