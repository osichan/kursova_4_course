/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type ClientCardEntity = {
    id: string;
    type: ClientCardEntity.type;
    bonusBalance: number;
    discountPercent: number;
    freeDelivery: boolean;
    updatedAt: string;
};
export namespace ClientCardEntity {
    export enum type {
        BONUS = 'BONUS',
        GOLD = 'GOLD',
        SOCIAL = 'SOCIAL',
    }
}

