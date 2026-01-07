/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type DeliveryOptionEntity = {
    id: string;
    type: DeliveryOptionEntity.type;
    /**
     * English name
     */
    nameEn: string;
    /**
     * Ukrainian name
     */
    nameUk: string;
    price: number;
    estimatedMinutes: number;
    isActive: boolean;
};
export namespace DeliveryOptionEntity {
    export enum type {
        COURIER = 'COURIER',
        PICKUP = 'PICKUP',
    }
}

