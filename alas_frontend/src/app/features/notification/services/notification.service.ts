import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { ApiResponse, Page } from '@shared/models/api-response.model';
import { Observable } from 'rxjs';
import {
  Notification,
  NotificationCount,
  GetNotificationsByUserRequest,
  CountNotificationByUserRequest,
  NotificationDetailRequest,
  FilterNotificationRequest,
  GetTop5NewestNotificationsRequest,
} from '@features/models/notification.model';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/notifications`;
  private readonly SKIP_LOADING_OPTIONS = {
    headers: new HttpHeaders({ 'X-Skip-Loading': 'true' })
  };

  getAllNotificationsByUser(
    payload: GetNotificationsByUserRequest,
  ): Observable<ApiResponse<Page<Notification>>> {
    return this.http.post<ApiResponse<Page<Notification>>>(
      `${this.API_URL}/getAllNotificationsByUser`,
      payload,
    );
  }

  countNotificationByUser(
    payload: CountNotificationByUserRequest,
  ): Observable<ApiResponse<NotificationCount>> {
    return this.http.post<ApiResponse<NotificationCount>>(
      `${this.API_URL}/countNotificationByUser`,
      payload,
    );
  }

  getNotificationDetail(
    payload: NotificationDetailRequest,
  ): Observable<ApiResponse<Notification>> {
    return this.http.post<ApiResponse<Notification>>(
      `${this.API_URL}/detail`,
      payload,
    );
  }

  filterNotifications(
    payload: FilterNotificationRequest,
  ): Observable<ApiResponse<Page<Notification>>> {
    return this.http.post<ApiResponse<Page<Notification>>>(
      `${this.API_URL}/filterNotification`,
      payload,
    );
  }

  getTop5NewestNotificationsByUser(
    payload: GetTop5NewestNotificationsRequest,
  ): Observable<ApiResponse<Notification[]>> {
    return this.http.post<ApiResponse<Notification[]>>(
      `${this.API_URL}/getTop5NewestNotificationsByUser`,
      payload,
      this.SKIP_LOADING_OPTIONS
    );
  }

  markAsRead(payload: {
    userId: number;
    notificationId: number;
  }): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(
      `${this.API_URL}/markAsReadNotification`,
      payload,
    );
  }

  markAllAsRead(payload: { userId: number }): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(
      `${this.API_URL}/markAllAsReadNotification`,
      payload,
    );
  }
}
