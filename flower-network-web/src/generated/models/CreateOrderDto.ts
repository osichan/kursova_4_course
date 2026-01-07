/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CreateOrderItemDto } from './CreateOrderItemDto';
export type CreateOrderDto = {
    occasion?: CreateOrderDto.occasion;
    /**
     * ID опции доставки
     */
    deliveryOptionId: string;
    /**
     * Адрес доставки (обязателен для курьерской доставки)
     */
    deliveryAddress?: string;
    /**
     * ID опции упаковки
     */
    packagingOptionId?: string;
    /**
     * Количество бонусов для использования
     */
    bonusToUse?: number;
    comment?: string;
    items: Array<CreateOrderItemDto>;
};
export namespace CreateOrderDto {
    export enum occasion {
        WEDDING = 'WEDDING',
        BIRTHDAY = 'BIRTHDAY',
        VALENTINES = 'VALENTINES',
        FUNERAL = 'FUNERAL',
        OTHER = 'OTHER',
    }
}

