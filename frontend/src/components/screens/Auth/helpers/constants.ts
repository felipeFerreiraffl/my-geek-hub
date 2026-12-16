import { AuthCardStyle, AuthCardVariant, AuthContent, AuthPhase } from "./types";

export const AUTH_TRANSITION = {
  fade: 0.3,
  resize: 0.4,
};

export const AUTH_CARD_STYLES: Record<AuthCardVariant, AuthCardStyle> = {
  form: {
    radius: 12,
    content: "w-100 flex flex-col items-center gap-10 py-10 px-5 rounded-lg",
  },
  cta: {
    radius: 8,
    content: "flex flex-col items-center gap-2 p-5 rounded-bs",
  },
};

export const AUTH_CONTENT: Record<AuthPhase, AuthContent> = {
  login: {
    title: "Login",
    description: "Access the most complete universe",
    action: "Enter",
    secondaryActionLabel: "Don't have an account?",
    secondaryAction: "Register",
    fields: [
      {
        label: "Email or username",
        input: {
          id: "userEmail",
          placeholder: "email@domain.com",
        },
      },
      {
        label: "Password",
        input: {
          id: "password",
          type: "password",
          placeholder: "******",
        },
      },
    ],
  },
  register: {
    title: "Register",
    description: "Create a new account and explore",
    action: "Create account",
    secondaryActionLabel: "Already have an account?",
    secondaryAction: "Login",
    fields: [
      {
        label: "Username",
        input: {
          id: "username",
          placeholder: "mgh_user",
        },
      },
      {
        label: "Email",
        input: {
          id: "email",
          type: "email",
          placeholder: "email@domain.com",
        },
      },
      {
        label: "Password",
        input: {
          id: "password",
          type: "password",
          placeholder: "******",
        },
      },
      {
        label: "Confirm password",
        input: {
          id: "confirmPassword",
          type: "password",
          placeholder: "******",
        },
      },
    ],
  },
};
