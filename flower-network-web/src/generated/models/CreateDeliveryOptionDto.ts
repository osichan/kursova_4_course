/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type CreateDeliveryOptionDto = {
    type: CreateDeliveryOptionDto.type;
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
    isActive?: boolean;
};
export namespace CreateDeliveryOptionDto {
    export enum type {
        COURIER = 'COURIER',
        PICKUP = 'PICKUP',
    }
}

