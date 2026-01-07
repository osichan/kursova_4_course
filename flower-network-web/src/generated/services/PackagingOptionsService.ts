/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CreatePackagingOptionDto } from '../models/CreatePackagingOptionDto';
import type { PackagingOptionEntity } from '../models/PackagingOptionEntity';
import type { UpdatePackagingOptionDto } from '../models/UpdatePackagingOptionDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class PackagingOptionsService {
    /**
     * Create a new packaging option (Admin only)
     * @param requestBody
     * @returns PackagingOptionEntity Packaging option created successfully
     * @throws ApiError
     */
    public static packagingOptionsControllerCreate(
        requestBody: CreatePackagingOptionDto,
    ): CancelablePromise<PackagingOptionEntity> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/packaging-options',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
            },
        });
    }
    /**
     * Get all active packaging options
     * @returns PackagingOptionEntity List of all active packaging options
     * @throws ApiError
     */
    public static packagingOptionsControllerFindAll(): CancelablePromise<Array<PackagingOptionEntity>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/packaging-options',
        });
    }
    /**
     * Get packaging option by ID
     * @param id
     * @returns PackagingOptionEntity Packaging option found
     * @throws ApiError
     */
    public static packagingOptionsControllerFindOne(
        id: string,
    ): CancelablePromise<PackagingOptionEntity> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/packaging-options/{id}',
            path: {
                'id': id,
            },
            errors: {
                404: `Packaging option not found`,
            },
        });
    }
    /**
     * Update packaging option (Admin only)
     * @param id
     * @param requestBody
     * @returns PackagingOptionEntity Packaging option updated successfully
     * @throws ApiError
     */
    public static packagingOptionsControllerUpdate(
        id: string,
        requestBody: UpdatePackagingOptionDto,
    ): CancelablePromise<PackagingOptionEntity> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/packaging-options/{id}',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Packaging option not found`,
            },
        });
    }
    /**
     * Delete packaging option (Admin only)
     * @param id
     * @returns PackagingOptionEntity Packaging option deleted successfully
     * @throws ApiError
     */
    public static packagingOptionsControllerRemove(
        id: string,
    ): CancelablePromise<PackagingOptionEntity> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/packaging-options/{id}',
            path: {
                'id': id,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Packaging option not found`,
            },
        });
    }
}
