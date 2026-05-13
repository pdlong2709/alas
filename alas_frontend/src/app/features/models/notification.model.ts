export interface Notification {
    id: number;
    userId: number;
    type: string;  
    title: string;
    message: string;
    targetType: string; 
    targetId: number;
    redirectUrl: string;
    isRead: boolean;
    readAt: string | null;
    createdAt: string;
}

export interface NotificationCount {
    totalNotifications: number;
    totalUnreadNotifications: number;
}

export interface GetNotificationsByUserRequest {
    userId: number;
    page: number;
    size: number;
}

export interface CountNotificationByUserRequest {
    userId: number;
}

export interface NotificationDetailRequest {
    userId: number;
    notificationId: number;
}

export interface FilterNotificationRequest {
    userId: number;
    keyword?: string | null;      
    isRead?: boolean | null;    
    createdFrom?: string | null;  
    createdTo?: string | null;   
    page: number;
    size: number;
}

export interface GetTop5NewestNotificationsRequest {
    userId: number;
}