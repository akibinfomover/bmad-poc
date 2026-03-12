import { ERROR_CODES } from "../errors/codes.js";

const PHONE_REGEX = /^\+?[1-9]\d{9,14}$/;
const POSTAL_REGEX = /^[A-Za-z0-9 -]{3,12}$/;

function nonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function normalizeOptional(value) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export function validateBuyerProfilePatchInput(input) {
  if (!input || typeof input !== "object") {
    return {
      ok: false,
      code: ERROR_CODES.BAD_REQUEST,
      message: "Invalid request payload.",
    };
  }

  const hasProfile = typeof input.profile === "object" && input.profile !== null;
  const hasShipping =
    typeof input.defaultShipping === "object" && input.defaultShipping !== null;

  if (!hasProfile && !hasShipping) {
    return {
      ok: false,
      code: ERROR_CODES.BAD_REQUEST,
      message: "profile or defaultShipping update is required.",
    };
  }

  const profile = {};
  if (hasProfile) {
    // Validate firstName if provided
    if (input.profile.firstName !== undefined) {
      if (!nonEmptyString(input.profile.firstName) || input.profile.firstName.trim().length > 80) {
        return {
          ok: false,
          code: ERROR_CODES.BAD_REQUEST,
          message: "firstName must be 1-80 characters if provided.",
        };
      }
      profile.firstName = input.profile.firstName.trim();
    }

    // Validate lastName if provided
    if (input.profile.lastName !== undefined) {
      if (!nonEmptyString(input.profile.lastName) || input.profile.lastName.trim().length > 80) {
        return {
          ok: false,
          code: ERROR_CODES.BAD_REQUEST,
          message: "lastName must be 1-80 characters if provided.",
        };
      }
      profile.lastName = input.profile.lastName.trim();
    }

    // At least one field must be provided in profile
    if (Object.keys(profile).length === 0) {
      return {
        ok: false,
        code: ERROR_CODES.BAD_REQUEST,
        message: "At least one profile field (firstName or lastName) must be provided.",
      };
    }
  }

  const defaultShipping = {};
  if (hasShipping) {
    // Validate name if provided
    if (input.defaultShipping.name !== undefined) {
      if (!nonEmptyString(input.defaultShipping.name) || input.defaultShipping.name.trim().length > 120) {
        return {
          ok: false,
          code: ERROR_CODES.BAD_REQUEST,
          message: "defaultShipping.name must be 1-120 characters if provided.",
        };
      }
      defaultShipping.name = input.defaultShipping.name.trim();
    }

    // Validate phone if provided
    if (input.defaultShipping.phone !== undefined) {
      if (!nonEmptyString(input.defaultShipping.phone) || !PHONE_REGEX.test(input.defaultShipping.phone.trim())) {
        return {
          ok: false,
          code: ERROR_CODES.BAD_REQUEST,
          message: "defaultShipping.phone is invalid if provided.",
        };
      }
      defaultShipping.phone = input.defaultShipping.phone.trim();
    }

    // Validate line1 if provided
    if (input.defaultShipping.line1 !== undefined) {
      if (!nonEmptyString(input.defaultShipping.line1) || input.defaultShipping.line1.trim().length > 200) {
        return {
          ok: false,
          code: ERROR_CODES.BAD_REQUEST,
          message: "defaultShipping.line1 must be 1-200 characters if provided.",
        };
      }
      defaultShipping.line1 = input.defaultShipping.line1.trim();
    }

    // Validate line2 if provided (optional field)
    if (input.defaultShipping.line2 !== undefined) {
      defaultShipping.line2 = normalizeOptional(input.defaultShipping.line2);
    }

    // Validate city if provided
    if (input.defaultShipping.city !== undefined) {
      if (!nonEmptyString(input.defaultShipping.city) || input.defaultShipping.city.trim().length > 100) {
        return {
          ok: false,
          code: ERROR_CODES.BAD_REQUEST,
          message: "defaultShipping.city must be 1-100 characters if provided.",
        };
      }
      defaultShipping.city = input.defaultShipping.city.trim();
    }

    // Validate state if provided
    if (input.defaultShipping.state !== undefined) {
      if (!nonEmptyString(input.defaultShipping.state) || input.defaultShipping.state.trim().length > 100) {
        return {
          ok: false,
          code: ERROR_CODES.BAD_REQUEST,
          message: "defaultShipping.state must be 1-100 characters if provided.",
        };
      }
      defaultShipping.state = input.defaultShipping.state.trim();
    }

    // Validate postalCode if provided
    if (input.defaultShipping.postalCode !== undefined) {
      if (!nonEmptyString(input.defaultShipping.postalCode) || !POSTAL_REGEX.test(input.defaultShipping.postalCode.trim())) {
        return {
          ok: false,
          code: ERROR_CODES.BAD_REQUEST,
          message: "defaultShipping.postalCode is invalid if provided.",
        };
      }
      defaultShipping.postalCode = input.defaultShipping.postalCode.trim();
    }

    // Validate country if provided
    if (input.defaultShipping.country !== undefined) {
      if (!nonEmptyString(input.defaultShipping.country) || input.defaultShipping.country.trim().length > 100) {
        return {
          ok: false,
          code: ERROR_CODES.BAD_REQUEST,
          message: "defaultShipping.country must be 1-100 characters if provided.",
        };
      }
      defaultShipping.country = input.defaultShipping.country.trim();
    }

    // At least one field must be provided in defaultShipping
    if (Object.keys(defaultShipping).length === 0) {
      return {
        ok: false,
        code: ERROR_CODES.BAD_REQUEST,
        message: "At least one defaultShipping field must be provided.",
      };
    }
  }

  return {
    ok: true,
    value: {
      profile: hasProfile ? profile : undefined,
      defaultShipping: hasShipping ? defaultShipping : undefined,
    },
  };
}
