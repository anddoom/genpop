import openApiSpec from '../../public/openapi.json';
import { jsonHeadResponse, jsonResponse } from './_shared';

export async function onRequestGet(): Promise<Response> {
  return jsonResponse(openApiSpec);
}

export async function onRequestHead(): Promise<Response> {
  return jsonHeadResponse();
}
