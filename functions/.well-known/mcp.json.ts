import mcpManifest from '../../docs/public/.well-known/mcp.json';
import { jsonResponse } from '../api/_shared';

export async function onRequestGet(): Promise<Response> {
  return jsonResponse(mcpManifest);
}
