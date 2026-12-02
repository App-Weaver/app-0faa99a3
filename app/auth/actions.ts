"use server";

import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";

export type AuthState = { error?: string };

function field(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" ? v.trim() : "";
}

export async function signInAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = field(formData, "email");
  const password = formData.get("password");
  if (!email || typeof password !== "string" || !password) {
    return { error: "Email and password are required." };
  }
  const { error } = await getAuth().signIn.email({ email, password });
  if (error) return { error: error.message || "Invalid email or password." };
  redirect("/dashboard");
}

export async function signUpAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const name = field(formData, "name");
  const email = field(formData, "email");
  const password = formData.get("password");
  if (!name || !email || typeof password !== "string" || !password) {
    return { error: "Name, email and password are required." };
  }
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  const { error } = await getAuth().signUp.email({ name, email, password });
  if (error) return { error: error.message || "Could not create account." };
  redirect("/dashboard");
}

export async function signOutAction() {
  await getAuth().signOut();
  redirect("/auth/sign-in");
}
