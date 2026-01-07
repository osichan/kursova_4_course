/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CreateBouquetItemDto } from './CreateBouquetItemDto';
export type CreateBouquetDto = {
    /**
     * English name
     */
    nameEn: string;
    /**
     * Ukrainian name
     */
    nameUk: string;
    /**
     * English description
     */
    descriptionEn?: string;
    /**
     * Ukrainian description
     */
    descriptionUk?: string;
    /**
     * Image URL
     */
    imageUrl?: string;
    /**
     * Base price
     */
    basePrice: number;
    isCustomizable?: boolean;
    occasion: CreateBouquetDto.occasion;
    isActive?: boolean;
    /**
     * Bouquet composition (flowers)
     */
    items?: Array<CreateBouquetItemDto>;
};
export namespace CreateBouquetDto {
    export enum occasion {
        WEDDING = 'WEDDING',
        BIRTHDAY = 'BIRTHDAY',
        VALENTINES = 'VALENTINES',
        FUNERAL = 'FUNERAL',
        OTHER = 'OTHER',
    }
}

