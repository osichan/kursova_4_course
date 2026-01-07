/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { BouquetEntity } from '../models/BouquetEntity';
import type { CreateBouquetDto } from '../models/CreateBouquetDto';
import type { CreateBouquetItemDto } from '../models/CreateBouquetItemDto';
import type { UpdateBouquetDto } from '../models/UpdateBouquetDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class BouquetsService {
    /**
     * Create a new bouquet (Admin only)
     * @param requestBody
     * @returns BouquetEntity Bouquet created successfully
     * @throws ApiError
     */
    public static bouquetsControllerCreate(
        requestBody: CreateBouquetDto,
    ): CancelablePromise<BouquetEntity> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/bouquets',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
            },
        });
    }
    /**
     * Get all bouquets with search and filters (optionally including inactive)
     * @param includeInactive
     * @param search Search by name or description (English or Ukrainian)
     * @param occasion Filter by occasion type
     * @param isActive Filter by active status
     * @param isCustomizable Filter by customizable status
     * @param minPrice Minimum base price
     * @param maxPrice Maximum base price
     * @returns BouquetEntity List of bouquets
     * @throws ApiError
     */
    public static bouquetsControllerFindAll(
        includeInactive: string,
        search?: string,
        occasion?: 'WEDDING' | 'BIRTHDAY' | 'VALENTINES' | 'FUNERAL' | 'OTHER',
        isActive?: boolean,
        isCustomizable?: boolean,
        minPrice?: number,
        maxPrice?: number,
    ): CancelablePromise<Array<BouquetEntity>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/bouquets',
            query: {
                'includeInactive': includeInactive,
                'search': search,
                'occasion': occasion,
                'isActive': isActive,
                'isCustomizable': isCustomizable,
                'minPrice': minPrice,
                'maxPrice': maxPrice,
            },
        });
    }
    /**
     * Get bouquet by ID
     * @param id
     * @returns BouquetEntity Bouquet found
     * @throws ApiError
     */
    public static bouquetsControllerFindOne(
        id: string,
    ): CancelablePromise<BouquetEntity> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/bouquets/{id}',
            path: {
                'id': id,
            },
            errors: {
                404: `Bouquet not found`,
            },
        });
    }
    /**
     * Update bouquet (Admin only)
     * @param id
     * @param requestBody
     * @returns BouquetEntity Bouquet updated successfully
     * @throws ApiError
     */
    public static bouquetsControllerUpdate(
        id: string,
        requestBody: UpdateBouquetDto,
    ): CancelablePromise<BouquetEntity> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/bouquets/{id}',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Bouquet not found`,
            },
        });
    }
    /**
     * Delete bouquet (Admin only)
     * @param id
     * @returns BouquetEntity Bouquet deleted successfully
     * @throws ApiError
     */
    public static bouquetsControllerRemove(
        id: string,
    ): CancelablePromise<BouquetEntity> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/bouquets/{id}',
            path: {
                'id': id,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Bouquet not found`,
            },
        });
    }
    /**
     * Add flower to bouquet (Admin only)
     * @param id
     * @param requestBody
     * @returns BouquetEntity Flower added to bouquet
     * @throws ApiError
     */
    public static bouquetsControllerAddFlower(
        id: string,
        requestBody: CreateBouquetItemDto,
    ): CancelablePromise<BouquetEntity> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/bouquets/{id}/items',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Bouquet not found`,
            },
        });
    }
    /**
     * Remove flower from bouquet (Admin only)
     * @param id
     * @param itemId
     * @returns BouquetEntity Flower removed from bouquet
     * @throws ApiError
     */
    public static bouquetsControllerRemoveFlower(
        id: string,
        itemId: string,
    ): CancelablePromise<BouquetEntity> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/bouquets/{id}/items/{itemId}',
            path: {
                'id': id,
                'itemId': itemId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Bouquet not found`,
            },
        });
    }
    /**
     * Update flower quantity in bouquet (Admin only)
     * @param itemId
     * @returns BouquetEntity Flower quantity updated
     * @throws ApiError
     */
    public static bouquetsControllerUpdateFlowerQuantity(
        itemId: string,
    ): CancelablePromise<BouquetEntity> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/bouquets/{id}/items/{itemId}',
            path: {
                'itemId': itemId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Item not found`,
            },
        });
    }
}
