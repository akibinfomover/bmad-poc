export function successEnvelope(data, meta) {
  return meta ? { data, meta } : { data };
}

export function errorEnvelope(code, message, details) {
  return details
    ? { error: { code, message, details } }
    : { error: { code, message } };
}
