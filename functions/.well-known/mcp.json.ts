import mcpManifest from '../../docs/public/.well-known/mcp.json';
import { jsonHeadResponse, jsonResponse } from '../api/_shared';

export async function onRequestGet(): Promise<Response> {
  return jsonResponse(mcpManifest);
}

export async function onRequestHead(): Promise<Response> {
  return jsonHeadResponse();
}
