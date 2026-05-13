import { AuthProvider } from "@shared/enums/auth-provider.enum";
import { UserRole } from "@shared/enums/user-role.enum";
import { UserStatus } from "@shared/enums/user-status.enum";

// =========== response backend model ===========

export interface UserDetailResponse {
    id: number;
    avatar: string | null;
    email: string | null;
    phone: string | null;
    fullName: string | null;
    dob: string | null;
    authProvider: AuthProvider | null;
    role: UserRole;
    status: UserStatus | null;
    createdAt: string | null;
    banReason: string | null;
    unbanReason: string | null;

    // nếu là expert hiển thị thêm vài thông tin
    profession: string | null;
    specialization: string | null;
}

export interface ExpertDetailResponse {
    id: number;
    userId: number;
    profession: string | null;
    specialization: string | null;
    bio: string | null;
    barAssociationNumber: string | null;
    licenseIssuedDate: string | null;
    workplace: string | null;
    address: string | null;
    status: boolean | null;
}

export interface ExpertBriefDetailResponse {
    id: number;
    email: string | null;
    phone: string | null;
    fullName: string | null;
    profession: string | null;
    specialization: string | null;
}

export interface NewAccountResponse {
    id: string;
    email: string;
    password: string;
    avatar: string | null;
    phone: string | null;
    fullName: string;
    dob: string | null;
    authProvider: AuthProvider;
    role: UserRole;
    status: UserStatus;
    createdAt: string | null;
}

export interface UserStatisticResponse {
    totalAccounts: number;
    totalUsers: number;
    totalExperts: number;
    totalAdmins: number;
    activeAccounts: number;
    inactiveAccounts: number;
    loginAccountToday: number;
    createdAccountToday: number;
}

// =========== request backend model ===========

export interface UserDetailRequest {
    id: number;
    email: string | null;
    phone: string | null;
    fullName: string | null;
    dob: string | null;
    role: UserRole | null;
    status: UserStatus | null;
    createdAt: string | null;
}

export interface ExpertDetailRequest {
    id: number;
    userId: number;
    profession: string | null;
    specialization: string | null;
    bio: string | null;
    barAssociationNumber: string | null;
    licenseIssuedDate: string | null;
    workplace: string | null;
    address: string | null;
    status: boolean | null;
}

export interface UserBanRequest {
    userId: number;
    reason: string;
}

export interface UserUnbanRequest {
    userId: number;
    reason: string;
}

export interface FilterUserRequest {
    email: string | null;
    fullName: string | null;
    userRole: UserRole; // bắt buộc phải chọn role khi filter
    phone: string | null;
    status: UserStatus | null;

    // trường hợp filter Expert sẽ có thêm các field sau
    barAssociationNumber: string | null;
    specialization: string | null;

    // pagination
    page: number;
    size: number;
}

export interface UserAccountCreateRequest {
    email: string;
    fullName: string;
    phone: string;
    accountType: UserRole; // ADMIN hoặc EXPERT
}