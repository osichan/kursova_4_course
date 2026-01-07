/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CreateFlowerDto } from '../models/CreateFlowerDto';
import type { FlowerEntity } from '../models/FlowerEntity';
import type { UpdateFlowerDto } from '../models/UpdateFlowerDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class FlowersService {
    /**
     * Create a new flower (Admin only)
     * @param requestBody
     * @returns FlowerEntity Flower created successfully
     * @throws ApiError
     */
    public static flowersControllerCreate(
        requestBody: CreateFlowerDto,
    ): CancelablePromise<FlowerEntity> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/flowers',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
            },
        });
    }
    /**
     * Get all flowers with search and filters (optionally including inactive)
     * @param includeInactive
     * @param search Search by name (English or Ukrainian)
     * @param isActive Filter by active status
     * @param available Filter by availability
     * @param minPrice Minimum price
     * @param maxPrice Maximum price
     * @param minQuantity Minimum quantity
     * @param maxQuantity Maximum quantity
     * @returns FlowerEntity List of flowers
     * @throws ApiError
     */
    public static flowersControllerFindAll(
        includeInactive: string,
        search?: string,
        isActive?: boolean,
        available?: boolean,
        minPrice?: number,
        maxPrice?: number,
        minQuantity?: number,
        maxQuantity?: number,
    ): CancelablePromise<Array<FlowerEntity>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/flowers',
            query: {
                'includeInactive': includeInactive,
                'search': search,
                'isActive': isActive,
                'available': available,
                'minPrice': minPrice,
                'maxPrice': maxPrice,
                'minQuantity': minQuantity,
                'maxQuantity': maxQuantity,
            },
        });
    }
    /**
     * Get flower by ID
     * @param id
     * @returns FlowerEntity Flower found
     * @throws ApiError
     */
    public static flowersControllerFindOne(
        id: string,
    ): CancelablePromise<FlowerEntity> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/flowers/{id}',
            path: {
                'id': id,
            },
            errors: {
                404: `Flower not found`,
            },
        });
    }
    /**
     * Update flower (Admin only)
     * @param id
     * @param requestBody
     * @returns FlowerEntity Flower updated successfully
     * @throws ApiError
     */
    public static flowersControllerUpdate(
        id: string,
        requestBody: UpdateFlowerDto,
    ): CancelablePromise<FlowerEntity> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/flowers/{id}',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Flower not found`,
            },
        });
    }
    /**
     * Delete flower (Admin only)
     * @param id
     * @returns FlowerEntity Flower deleted successfully
     * @throws ApiError
     */
    public static flowersControllerRemove(
        id: string,
    ): CancelablePromise<FlowerEntity> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/flowers/{id}',
            path: {
                'id': id,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Flower not found`,
            },
        });
    }
}
