export interface UserProfile {
  id: number;
  avatar: string | null;
  email: string;
  phone: string | null;
  fullName: string;
  role: string;
  status: string;
  createdAt: string;
}
