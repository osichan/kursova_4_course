/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type UpdateDeliveryOptionDto = {
    type?: UpdateDeliveryOptionDto.type;
    name?: string;
    price?: number;
    estimatedMinutes?: number;
    isActive?: boolean;
};
export namespace UpdateDeliveryOptionDto {
    export enum type {
        COURIER = 'COURIER',
        PICKUP = 'PICKUP',
    }
}

