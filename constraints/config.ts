export const statuses = ["active", "inactive", "suspended"];
export type Organization = {
  id: string;
  name: string;
  slug: string;
  legal_name: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  gstin: string | null;
  pan: string | null;
  currency: string;
  timezone: string;
  status: string;
  created_at: string;
  updated_at: string;
};
export type Change = {
  id: string;
  organization_id: string;
  status: string;
  created_at: string;
  requested_data: Record<string, string | null>;
};
export const password_rule =
  "(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[@$!%*?&#])[A-Za-z0-9@$!%*?&#]{8,64}";
export const password_hint =
  "Use 8–64 characters with uppercase, lowercase, a number and a symbol from @$!%*?&#.";
export function date(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
export function newest(a: Organization, b: Organization) {
  return Date.parse(b.created_at) - Date.parse(a.created_at);
}
