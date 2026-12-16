import openApiSpec from '../../docs/public/openapi.json';
import { jsonResponse } from './_shared';

export async function onRequestGet(): Promise<Response> {
  return jsonResponse(openApiSpec);
}
