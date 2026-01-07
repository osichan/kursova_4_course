/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type UpdateOrderDto = {
    status?: UpdateOrderDto.status;
    occasion?: UpdateOrderDto.occasion;
    deliveryType?: UpdateOrderDto.deliveryType;
    deliveryAddress?: string;
    packagingOptionId?: string;
    subtotal?: number;
    discountTotal?: number;
    deliveryFee?: number;
    total?: number;
    bonusEarned?: number;
    bonusUsed?: number;
    comment?: string;
};
export namespace UpdateOrderDto {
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

