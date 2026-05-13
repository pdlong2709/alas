import { UserRole } from "@shared/enums/user-role.enum";
import { UserStatus } from "@shared/enums/user-status.enum";

export const toUserRole = (value: string | null | undefined): UserRole | null => {
    switch (value) {
        case 'USER':
            return UserRole.USER;
        case 'EXPERT':
            return UserRole.EXPERT;
        case 'ADMIN': return UserRole.ADMIN;
        default: return null;
    }
}

export const toUserStatus = (value: string | null | undefined) => {
    switch (value) {
        case 'ACTIVE':
            return UserStatus.ACTIVE;
        case 'INACTIVE':
            return UserStatus.INACTIVE;
        default: return null;
    }
}