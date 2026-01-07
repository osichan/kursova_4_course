/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { NotificationEntity } from '../models/NotificationEntity';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class NotificationsService {
    /**
     * Get my notifications
     * @returns NotificationEntity List of user notifications
     * @throws ApiError
     */
    public static notificationsControllerFindMyNotifications(): CancelablePromise<Array<NotificationEntity>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/notifications/me',
            errors: {
                401: `Unauthorized`,
            },
        });
    }
    /**
     * Mark notification as read
     * @param id
     * @returns NotificationEntity Notification marked as read
     * @throws ApiError
     */
    public static notificationsControllerMarkAsRead(
        id: string,
    ): CancelablePromise<NotificationEntity> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/notifications/{id}/read',
            path: {
                'id': id,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden - not your notification`,
                404: `Notification not found`,
            },
        });
    }
    /**
     * Mark all notifications as read
     * @returns any All notifications marked as read
     * @throws ApiError
     */
    public static notificationsControllerMarkAllAsRead(): CancelablePromise<{
        count?: number;
    }> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/notifications/mark-all-read',
            errors: {
                401: `Unauthorized`,
            },
        });
    }
}
