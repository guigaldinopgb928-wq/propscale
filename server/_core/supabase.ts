import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error("Missing Supabase environment variables");
}

/**
 * Server-side Supabase client with admin privileges
 * Use this for server-side operations like creating users, updating records, etc.
 */
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

/**
 * Get user by ID from Supabase
 */
export async function getUserById(userId: string) {
  const { data, error } = await supabaseAdmin.auth.admin.getUserById(userId);
  if (error) throw error;
  return data.user;
}

/**
 * Create user in Supabase
 */
export async function createUser(email: string, password: string) {
  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) throw error;
  return data.user;
}

/**
 * Get user by email
 */
export async function getUserByEmail(email: string) {
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .select("*")
    .eq("email", email)
    .single();
  if (error && error.code !== "PGRST116") throw error;
  return data;
}

/**
 * Create user profile in database
 */
export async function createUserProfile(
  userId: string,
  email: string,
  name?: string
) {
  const { data, error } = await supabaseAdmin.from("profiles").insert({
    id: userId,
    email,
    name: name || email.split("@")[0],
    created_at: new Date().toISOString(),
  });
  if (error) throw error;
  return data;
}

/**
 * Update user subscription plan
 */
export async function updateUserPlan(userId: string, plan: string) {
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .update({ plan, updated_at: new Date().toISOString() })
    .eq("id", userId);
  if (error) throw error;
  return data;
}

/**
 * Get user profile with plan info
 */
export async function getUserProfile(userId: string) {
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
  if (error) throw error;
  return data;
}
