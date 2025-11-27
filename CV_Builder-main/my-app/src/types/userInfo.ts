export interface UserInfo {
  id: string;
  username: string;
  email: string;
  firstName: string; // ✅ sửa đúng chính tả
  lastName?: string;
  password?: string;
  dob?: string;
  avatar?: string;
  roles: string[];
  status: "ACTIVE" | "INACTIVE" | "BLOCKED";

}
