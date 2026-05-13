export interface ChangePasswordRequest {
  id: string;
  oldPassword: string;
  newPassword: string;
  reNewPassword: string;
}

