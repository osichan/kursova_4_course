/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AddBonusDto } from '../models/AddBonusDto';
import type { ClientCardEntity } from '../models/ClientCardEntity';
import type { UpdateClientCardDto } from '../models/UpdateClientCardDto';
import type { UseBonusDto } from '../models/UseBonusDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class ClientCardService {
    /**
     * Get current user client card
     * @returns ClientCardEntity Current user client card
     * @throws ApiError
     */
    public static clientCardControllerGetMyCard(): CancelablePromise<ClientCardEntity> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/client-card/me',
            errors: {
                401: `Unauthorized`,
                404: `Client card not found`,
            },
        });
    }
    /**
     * Get all client cards with search and filters (Admin only)
     * @param search Search by user email, full name, or phone
     * @param type Filter by card type
     * @param freeDelivery Filter by free delivery status
     * @param minBonusBalance Minimum bonus balance
     * @param maxBonusBalance Maximum bonus balance
     * @param minDiscountPercent Minimum discount percent
     * @param maxDiscountPercent Maximum discount percent
     * @returns ClientCardEntity List of all client cards
     * @throws ApiError
     */
    public static clientCardControllerList(
        search?: string,
        type?: 'BONUS' | 'GOLD' | 'SOCIAL',
        freeDelivery?: boolean,
        minBonusBalance?: number,
        maxBonusBalance?: number,
        minDiscountPercent?: number,
        maxDiscountPercent?: number,
    ): CancelablePromise<Array<ClientCardEntity>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/client-card',
            query: {
                'search': search,
                'type': type,
                'freeDelivery': freeDelivery,
                'minBonusBalance': minBonusBalance,
                'maxBonusBalance': maxBonusBalance,
                'minDiscountPercent': minDiscountPercent,
                'maxDiscountPercent': maxDiscountPercent,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
            },
        });
    }
    /**
     * Get client card by ID (Admin only)
     * @param id
     * @returns ClientCardEntity Client card found
     * @throws ApiError
     */
    public static clientCardControllerGetById(
        id: string,
    ): CancelablePromise<ClientCardEntity> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/client-card/{id}',
            path: {
                'id': id,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Client card not found`,
            },
        });
    }
    /**
     * Update client card (Admin only)
     * @param id
     * @param requestBody
     * @returns ClientCardEntity Client card updated
     * @throws ApiError
     */
    public static clientCardControllerUpdate(
        id: string,
        requestBody: UpdateClientCardDto,
    ): CancelablePromise<ClientCardEntity> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/client-card/{id}',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Client card not found`,
            },
        });
    }
    /**
     * Add bonus to client card (Admin only)
     * @param id
     * @param requestBody
     * @returns ClientCardEntity Bonus added successfully
     * @throws ApiError
     */
    public static clientCardControllerAddBonus(
        id: string,
        requestBody: AddBonusDto,
    ): CancelablePromise<ClientCardEntity> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/client-card/{id}/add-bonus',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Client card not found`,
            },
        });
    }
    /**
     * Use bonus from client card (Admin only)
     * @param id
     * @param requestBody
     * @returns ClientCardEntity Bonus used successfully
     * @throws ApiError
     */
    public static clientCardControllerUseBonus(
        id: string,
        requestBody: UseBonusDto,
    ): CancelablePromise<ClientCardEntity> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/client-card/{id}/use-bonus',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Insufficient bonus balance`,
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Client card not found`,
            },
        });
    }
}
