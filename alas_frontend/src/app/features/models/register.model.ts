import { UserRole } from "../../shared/enums/user-role.enum";
import { UserStatus } from "../../shared/enums/user-status.enum";

export interface RegisterRequest {
    email: string;
    password: string;
    rePassword: string;
    fullName: string;
}

export interface VerifyOTPRequest {
    email: string;
    password: string;
    fullName: string;
    otp: string;
}

export interface RegisterResponse {
    id: number;
    email: string;
    fullName: string;
    role: UserRole;
    status: UserStatus;
    createdAt: Date;
}
