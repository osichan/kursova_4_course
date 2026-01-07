/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CreateDeliveryOptionDto } from '../models/CreateDeliveryOptionDto';
import type { DeliveryOptionEntity } from '../models/DeliveryOptionEntity';
import type { UpdateDeliveryOptionDto } from '../models/UpdateDeliveryOptionDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class DeliveryOptionsService {
    /**
     * Create a new delivery option (Admin only)
     * @param requestBody
     * @returns DeliveryOptionEntity Delivery option created successfully
     * @throws ApiError
     */
    public static deliveryOptionsControllerCreate(
        requestBody: CreateDeliveryOptionDto,
    ): CancelablePromise<DeliveryOptionEntity> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/delivery-options',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
            },
        });
    }
    /**
     * Get all active delivery options
     * @returns DeliveryOptionEntity List of all active delivery options
     * @throws ApiError
     */
    public static deliveryOptionsControllerFindAll(): CancelablePromise<Array<DeliveryOptionEntity>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/delivery-options',
        });
    }
    /**
     * Get delivery option by ID
     * @param id
     * @returns DeliveryOptionEntity Delivery option found
     * @throws ApiError
     */
    public static deliveryOptionsControllerFindOne(
        id: string,
    ): CancelablePromise<DeliveryOptionEntity> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/delivery-options/{id}',
            path: {
                'id': id,
            },
            errors: {
                404: `Delivery option not found`,
            },
        });
    }
    /**
     * Update delivery option (Admin only)
     * @param id
     * @param requestBody
     * @returns DeliveryOptionEntity Delivery option updated successfully
     * @throws ApiError
     */
    public static deliveryOptionsControllerUpdate(
        id: string,
        requestBody: UpdateDeliveryOptionDto,
    ): CancelablePromise<DeliveryOptionEntity> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/delivery-options/{id}',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Delivery option not found`,
            },
        });
    }
    /**
     * Delete delivery option (Admin only)
     * @param id
     * @returns DeliveryOptionEntity Delivery option deleted successfully
     * @throws ApiError
     */
    public static deliveryOptionsControllerRemove(
        id: string,
    ): CancelablePromise<DeliveryOptionEntity> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/delivery-options/{id}',
            path: {
                'id': id,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Delivery option not found`,
            },
        });
    }
}
