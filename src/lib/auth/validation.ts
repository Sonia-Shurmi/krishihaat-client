import { BANGLADESH_DISTRICTS } from "@/lib/constants";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type AccountType = "user" | "operator";

export type LoginFieldValues = {
  email: string;
  password: string;
};

export type LoginFieldErrors = Partial<Record<keyof LoginFieldValues, string>>;

export type RegisterFieldValues = {
  name: string;
  email: string;
  password: string;
  phone: string;
  district: string;
  accountType: AccountType;
  farmName: string;
};

export type RegisterFieldErrors = Partial<Record<keyof RegisterFieldValues, string>>;

export type PasswordRuleCheck = {
  id: "length" | "uppercase" | "lowercase";
  label: string;
  passed: boolean;
};

/**
 * Password rules match the assignment specification and backend minimum length (6).
 */
export function getPasswordChecks(password: string): PasswordRuleCheck[] {
  return [
    {
      id: "length",
      label: "At least 6 characters",
      passed: password.length >= 6,
    },
    {
      id: "uppercase",
      label: "At least one uppercase letter",
      passed: /[A-Z]/.test(password),
    },
    {
      id: "lowercase",
      label: "At least one lowercase letter",
      passed: /[a-z]/.test(password),
    },
  ];
}

export function validateLoginFields(values: LoginFieldValues): LoginFieldErrors {
  const errors: LoginFieldErrors = {};
  const email = values.email.trim();

  if (!email) {
    errors.email = "Email is required.";
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Password is required.";
  }

  return errors;
}

export function validateRegisterFields(values: RegisterFieldValues): RegisterFieldErrors {
  const errors: RegisterFieldErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const phone = values.phone.trim();
  const farmName = values.farmName.trim();

  if (!name) {
    errors.name = "Full name is required.";
  } else if (name.length < 2) {
    errors.name = "Full name must be at least 2 characters.";
  } else if (name.length > 80) {
    errors.name = "Full name cannot exceed 80 characters.";
  }

  if (!email) {
    errors.email = "Email is required.";
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Password is required.";
  } else {
    const failed = getPasswordChecks(values.password).filter((check) => !check.passed);
    if (failed.length > 0) {
      errors.password = `Password must have ${failed.map((item) => item.label.toLowerCase()).join(", ")}.`;
    }
  }

  if (!phone) {
    errors.phone = "Phone number is required.";
  } else if (phone.length < 6 || phone.length > 30) {
    errors.phone = "Enter a valid phone number.";
  }

  if (!values.district) {
    errors.district = "Please select your district.";
  } else if (!BANGLADESH_DISTRICTS.includes(values.district as (typeof BANGLADESH_DISTRICTS)[number])) {
    errors.district = "Please select a valid district.";
  }

  if (values.accountType !== "user" && values.accountType !== "operator") {
    errors.accountType = "Please choose Buyer or Operator.";
  }

  if (values.accountType === "operator") {
    if (!farmName) {
      errors.farmName = "Farm or group name is required for operator accounts.";
    } else if (farmName.length < 2) {
      errors.farmName = "Farm or group name must be at least 2 characters.";
    } else if (farmName.length > 120) {
      errors.farmName = "Farm or group name cannot exceed 120 characters.";
    }
  }

  return errors;
}
