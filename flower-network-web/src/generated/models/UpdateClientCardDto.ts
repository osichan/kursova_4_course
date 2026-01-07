/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type UpdateClientCardDto = {
    type?: UpdateClientCardDto.type;
    discountPercent?: number;
    freeDelivery?: boolean;
};
export namespace UpdateClientCardDto {
    export enum type {
        BONUS = 'BONUS',
        GOLD = 'GOLD',
        SOCIAL = 'SOCIAL',
    }
}

