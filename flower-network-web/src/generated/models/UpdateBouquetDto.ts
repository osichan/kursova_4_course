/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type UpdateBouquetDto = {
    /**
     * English name
     */
    nameEn?: string;
    /**
     * Ukrainian name
     */
    nameUk?: string;
    /**
     * English description
     */
    descriptionEn?: string;
    /**
     * Ukrainian description
     */
    descriptionUk?: string;
    imageUrl?: string;
    basePrice?: number;
    isCustomizable?: boolean;
    occasion?: UpdateBouquetDto.occasion;
    isActive?: boolean;
};
export namespace UpdateBouquetDto {
    export enum occasion {
        WEDDING = 'WEDDING',
        BIRTHDAY = 'BIRTHDAY',
        VALENTINES = 'VALENTINES',
        FUNERAL = 'FUNERAL',
        OTHER = 'OTHER',
    }
}

