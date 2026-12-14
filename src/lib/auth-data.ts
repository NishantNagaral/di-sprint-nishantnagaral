import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";

import { supabase } from "@/integrations/supabase/client";
import { ROLES, normalizeEmail, type Session } from "@/lib/auth";

const CONNECTION_ERROR =
  "We could not reach the dairy. Please check your connection and try again.";
const SIGN_UP_FAILED = "We could not create your account. Please try again.";
/** Postgres code for the `raise exception` messages written in 02_users_login.sql. */
const RULE_ERROR_CODE = "P0001";

const userRowSchema = z.object({
  user_email: z.string(),
  user_role: z.enum(ROLES),
  user_household_id: z.string().nullable(),
});

const unclaimedSchema = z.array(z.object({ household_id: z.string(), household_name: z.string() }));

export interface UnclaimedHousehold {
  id: string;
  name: string;
}

function toSession(data: unknown): Session | null {
  const rows = z.array(userRowSchema).safeParse(data);
  const row = rows.success ? rows.data[0] : undefined;
  if (!row) return null;
  return { email: row.user_email, role: row.user_role, householdId: row.user_household_id };
}

export async function signIn(email: string, password: string): Promise<Session> {
  const { data, error } = await supabase.rpc("app_login", {
    p_email: normalizeEmail(email),
    p_password: password,
  });
  if (error) throw new Error(CONNECTION_ERROR);
  const session = toSession(data);
  if (!session) throw new Error("Wrong email or password.");
  return session;
}

export async function signUp(
  email: string,
  password: string,
  householdId: string,
): Promise<Session> {
  const { data, error } = await supabase.rpc("app_signup", {
    p_email: normalizeEmail(email),
    p_password: password,
    p_household_id: householdId,
  });
  if (error) throw new Error(error.code === RULE_ERROR_CODE ? error.message : CONNECTION_ERROR);
  const session = toSession(data);
  if (!session) throw new Error(SIGN_UP_FAILED);
  return session;
}

export const unclaimedHouseholdsQuery = () =>
  queryOptions({
    queryKey: ["unclaimed-households"],
    queryFn: async (): Promise<UnclaimedHousehold[]> => {
      const { data, error } = await supabase.rpc("app_unclaimed_households");
      if (error) throw new Error(CONNECTION_ERROR);
      const rows = unclaimedSchema.parse(data);
      return rows.map((row) => ({ id: row.household_id, name: row.household_name }));
    },
  });
