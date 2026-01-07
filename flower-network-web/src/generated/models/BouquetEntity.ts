/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { BouquetItemEntity } from './BouquetItemEntity';
export type BouquetEntity = {
    id: string;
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
    descriptionEn?: Record<string, any> | null;
    /**
     * Ukrainian description
     */
    descriptionUk?: Record<string, any> | null;
    imageUrl?: Record<string, any> | null;
    basePrice: number;
    isCustomizable: boolean;
    occasion: BouquetEntity.occasion;
    isActive: boolean;
    items?: Array<BouquetItemEntity>;
    createdAt: string;
    updatedAt: string;
};
export namespace BouquetEntity {
    export enum occasion {
        WEDDING = 'WEDDING',
        BIRTHDAY = 'BIRTHDAY',
        VALENTINES = 'VALENTINES',
        FUNERAL = 'FUNERAL',
        OTHER = 'OTHER',
    }
}

