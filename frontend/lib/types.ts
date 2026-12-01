/** Types mirroring backend schemas (backend/app/schemas). */

export type Role = "submitter" | "student";

export interface StudentProfile {
  username: string;
  bio: string | null;
  university: string | null;
  degree: string | null;
  skills: string[];
  github_url: string | null;
  portfolio_url: string | null;
}

export interface Me {
  id: string;
  email: string;
  name: string;
  avatar_url: string | null;
  role: Role | null;
  email_notifications: boolean;
  student_profile: StudentProfile | null;
}

export interface PublicProjectSummary {
  slug: string;
  title: string;
}

/** GET /students/{username} — public, never contains email. */
export interface PublicStudent {
  username: string;
  name: string;
  avatar_url: string | null;
  bio: string | null;
  university: string | null;
  degree: string | null;
  skills: string[];
  github_url: string | null;
  portfolio_url: string | null;
  member_since: string;
  projects: PublicProjectSummary[];
}

export interface AuthResponse {
  access_token: string;
  token_type: "bearer";
  expires_in: number;
  user: Me;
  is_new: boolean;
}
