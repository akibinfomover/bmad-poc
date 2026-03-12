import { ERROR_CODES } from "../errors/codes.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[1-9]\d{9,14}$/;

export function validateRegistrationInput(input) {
  if (!input || typeof input !== "object") {
    return {
      ok: false,
      code: ERROR_CODES.BAD_REQUEST,
      message: "Invalid request payload.",
    };
  }

  const email =
    typeof input.email === "string" && input.email.trim()
      ? input.email.trim().toLowerCase()
      : undefined;
  const phone =
    typeof input.phone === "string" && input.phone.trim()
      ? input.phone.trim()
      : undefined;
  const password =
    typeof input.password === "string" ? input.password.trim() : "";

  if (!email && !phone) {
    return {
      ok: false,
      code: ERROR_CODES.INVALID_CONTACT,
      message: "Either email or phone is required.",
    };
  }

  if (email && !EMAIL_REGEX.test(email)) {
    return {
      ok: false,
      code: ERROR_CODES.INVALID_CONTACT,
      message: "Email format is invalid.",
    };
  }

  if (phone && !PHONE_REGEX.test(phone)) {
    return {
      ok: false,
      code: ERROR_CODES.INVALID_CONTACT,
      message: "Phone format is invalid.",
    };
  }

  if (password.length < 8) {
    return {
      ok: false,
      code: ERROR_CODES.INVALID_PASSWORD,
      message: "Password must be at least 8 characters.",
    };
  }

  return { ok: true, value: { email, phone, password } };
}

export function validateVerificationInput(input) {
  if (!input || typeof input !== "object") {
    return {
      ok: false,
      code: ERROR_CODES.BAD_REQUEST,
      message: "Invalid request payload.",
    };
  }

  const userId = typeof input.userId === "string" ? input.userId.trim() : "";
  const code = typeof input.code === "string" ? input.code.trim() : "";

  if (!userId || !code) {
    return {
      ok: false,
      code: ERROR_CODES.BAD_REQUEST,
      message: "userId and code are required.",
    };
  }

  return { ok: true, value: { userId, code } };
}

export function validateSignInInput(input) {
  if (!input || typeof input !== "object") {
    return {
      ok: false,
      code: ERROR_CODES.BAD_REQUEST,
      message: "Invalid request payload.",
    };
  }

  const identifier =
    typeof input.identifier === "string" ? input.identifier.trim() : "";
  const password =
    typeof input.password === "string" ? input.password.trim() : "";

  if (!identifier || !password) {
    return {
      ok: false,
      code: ERROR_CODES.BAD_REQUEST,
      message: "identifier and password are required.",
    };
  }

  return { ok: true, value: { identifier, password } };
}

export function validateRecoveryRequestInput(input) {
  if (!input || typeof input !== "object") {
    return {
      ok: false,
      code: ERROR_CODES.BAD_REQUEST,
      message: "Invalid request payload.",
    };
  }

  const identifier =
    typeof input.identifier === "string" ? input.identifier.trim() : "";
  if (!identifier) {
    return {
      ok: false,
      code: ERROR_CODES.BAD_REQUEST,
      message: "identifier is required.",
    };
  }

  const isEmail = identifier.includes("@");
  if (isEmail && !EMAIL_REGEX.test(identifier.toLowerCase())) {
    return {
      ok: false,
      code: ERROR_CODES.INVALID_CONTACT,
      message: "Email format is invalid.",
    };
  }
  if (!isEmail && !PHONE_REGEX.test(identifier)) {
    return {
      ok: false,
      code: ERROR_CODES.INVALID_CONTACT,
      message: "Phone format is invalid.",
    };
  }

  return {
    ok: true,
    value: { identifier: isEmail ? identifier.toLowerCase() : identifier },
  };
}

export function validateRecoveryResetInput(input) {
  if (!input || typeof input !== "object") {
    return {
      ok: false,
      code: ERROR_CODES.BAD_REQUEST,
      message: "Invalid request payload.",
    };
  }

  const userId = typeof input.userId === "string" ? input.userId.trim() : "";
  const code = typeof input.code === "string" ? input.code.trim() : "";
  const newPassword =
    typeof input.newPassword === "string" ? input.newPassword.trim() : "";

  if (!userId || !code || !newPassword) {
    return {
      ok: false,
      code: ERROR_CODES.BAD_REQUEST,
      message: "userId, code, and newPassword are required.",
    };
  }

  if (newPassword.length < 8) {
    return {
      ok: false,
      code: ERROR_CODES.INVALID_PASSWORD,
      message: "Password must be at least 8 characters.",
    };
  }

  return { ok: true, value: { userId, code, newPassword } };
}
