const samplingFields = ['temperature', 'top_p', 'presence_penalty', 'frequency_penalty'] as const;

/** An HTTP failure or an upstream error envelope, distinct from malformed output or a local error. */
export class ChatRequestError extends Error {
  constructor(readonly detail: string, readonly status?: number) {
    super((status ? 'HTTP ' + status + (detail ? '：' : '') : '') + detail.slice(0, 320));
  }

  rejectedField(): string | undefined {
    const status = this.status ?? Number(/\bHTTP\s+(\d{3})\b/i.exec(this.detail)?.[1]);
    if (status && status !== 400 && status !== 422) return;
    const text = this.detail.toLowerCase().replaceAll('\\', '');
    // OpenAI error.param/code also survive hosts that wrap the JSON inside error.message.
    const param = /"param"\s*:\s*"([a-z_]+)"/.exec(text)?.[1];
    if (param && /"(?:code|type)"\s*:\s*"(?:unsupported_parameter|unknown_parameter|unrecognized_parameter|extra_forbidden)"/.test(text)) return param;
    if (param && samplingFields.some(field => field === param) && /"code"\s*:\s*"unsupported_value"/.test(text)) return param;
    const named = /(?:unsupported|unknown|unrecognized|unexpected|not supported) (?:request )?(?:parameter|argument|field|keyword argument|body argument)(?: supplied)?[\s:'"`]+([a-z_]+)\b/.exec(text);
    if (named) return named[1];
    const unsupported = /(?:does not support|doesn't support|不支持)\s*(?:the )?(?:parameter )?['"`]?\b(max_(?:completion_)?tokens|temperature|top_p|presence_penalty|frequency_penalty|reasoning_effort)\b/.exec(text);
    if (unsupported) return unsupported[1];
    const rejected = /\b([a-z_]+)['"`]?\s+(?:(?:is|was|are) )?(?:not supported|unsupported|not allowed|not permitted|unrecognized|unknown)\b/.exec(text);
    if (rejected) return rejected[1];
    return /\b(temperature|top_p|presence_penalty|frequency_penalty|reasoning_effort)['"`]? does not support\b/.exec(text)?.[1];
  }
}
