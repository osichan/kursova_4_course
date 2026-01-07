/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type NotificationEntity = {
    id: string;
    userId: string;
    type: NotificationEntity.type;
    /**
     * English title
     */
    titleEn: string;
    /**
     * Ukrainian title
     */
    titleUk: string;
    /**
     * English message
     */
    messageEn: string;
    /**
     * Ukrainian message
     */
    messageUk: string;
    isRead: boolean;
    createdAt: string;
};
export namespace NotificationEntity {
    export enum type {
        NEW_PRODUCT = 'NEW_PRODUCT',
        ORDER_READY = 'ORDER_READY',
        BONUS_ADDED = 'BONUS_ADDED',
        ORDER_STATUS_CHANGED = 'ORDER_STATUS_CHANGED',
    }
}

