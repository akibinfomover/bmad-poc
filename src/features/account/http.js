import { ERROR_CODES } from "../../lib/errors/codes.js";
import { errorEnvelope, successEnvelope } from "../../lib/errors/envelope.js";
import { validateBuyerProfilePatchInput } from "../../lib/validations/account.js";
import { handleProtectedBuyerAccess } from "../auth/http.js";
import { getBuyerProfileById, updateBuyerProfileById } from "./service.js";

async function resolveBuyerSession(sessionToken) {
  const auth = await handleProtectedBuyerAccess(sessionToken);
  if (auth.status !== 200) {
    return auth;
  }
  return {
    status: 200,
    userId: auth.body.data.userId,
  };
}

export async function handleGetBuyerProfile(sessionToken) {
  const auth = await resolveBuyerSession(sessionToken);
  if (auth.status !== 200) {
    return auth;
  }

  const result = await getBuyerProfileById({ userId: auth.userId });
  if (!result.ok) {
    const status = result.code === ERROR_CODES.CONFIGURATION_ERROR ? 500 : 401;
    return {
      status,
      body: errorEnvelope(result.code, result.message),
    };
  }

  return {
    status: 200,
    body: successEnvelope(result.data),
  };
}

export async function handlePatchBuyerProfile(payload, sessionToken) {
  const parsed = validateBuyerProfilePatchInput(payload);
  if (!parsed.ok) {
    return {
      status: 400,
      body: errorEnvelope(parsed.code, parsed.message),
    };
  }

  const auth = await resolveBuyerSession(sessionToken);
  if (auth.status !== 200) {
    return auth;
  }

  const result = await updateBuyerProfileById({
    userId: auth.userId,
    input: parsed.value,
  });
  if (!result.ok) {
    const status = result.code === ERROR_CODES.CONFIGURATION_ERROR ? 500 : 401;
    return {
      status,
      body: errorEnvelope(result.code, result.message),
    };
  }

  return {
    status: 200,
    body: successEnvelope(result.data),
  };
}
