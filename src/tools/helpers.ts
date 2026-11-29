import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';

/** Todas as tools deste servidor apenas leem dados locais. */
export const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;

export function text(markdown: string): CallToolResult {
  return { content: [{ type: 'text', text: markdown }] };
}

export function error(message: string): CallToolResult {
  return { isError: true, content: [{ type: 'text', text: message }] };
}
