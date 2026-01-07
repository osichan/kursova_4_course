/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OrderItemEntity } from './OrderItemEntity';
import type { PackagingOptionEntity } from './PackagingOptionEntity';
export type OrderEntity = {
    id: string;
    userId: string;
    status: OrderEntity.status;
    occasion: OrderEntity.occasion;
    deliveryType: OrderEntity.deliveryType;
    deliveryAddress?: Record<string, any> | null;
    packagingOptionId?: Record<string, any> | null;
    subtotal: number;
    discountTotal: number;
    deliveryFee: number;
    total: number;
    bonusEarned: number;
    bonusUsed: number;
    comment?: Record<string, any> | null;
    createdAt: string;
    updatedAt: string;
    items?: Array<OrderItemEntity>;
    packagingOption?: PackagingOptionEntity;
};
export namespace OrderEntity {
    export enum status {
        CREATED = 'CREATED',
        CONFIRMED = 'CONFIRMED',
        IN_PROGRESS = 'IN_PROGRESS',
        READY = 'READY',
        DELIVERING = 'DELIVERING',
        COMPLETED = 'COMPLETED',
        CANCELED = 'CANCELED',
    }
    export enum occasion {
        WEDDING = 'WEDDING',
        BIRTHDAY = 'BIRTHDAY',
        VALENTINES = 'VALENTINES',
        FUNERAL = 'FUNERAL',
        OTHER = 'OTHER',
    }
    export enum deliveryType {
        COURIER = 'COURIER',
        PICKUP = 'PICKUP',
    }
}

