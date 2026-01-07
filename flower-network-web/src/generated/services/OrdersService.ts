/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CreateOrderDto } from '../models/CreateOrderDto';
import type { OrderEntity } from '../models/OrderEntity';
import type { UpdateOrderDto } from '../models/UpdateOrderDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class OrdersService {
    /**
     * Create a new order (for current user)
     * @param requestBody
     * @returns OrderEntity Order created successfully
     * @throws ApiError
     */
    public static ordersControllerCreate(
        requestBody: CreateOrderDto,
    ): CancelablePromise<OrderEntity> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/orders',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                401: `Unauthorized`,
            },
        });
    }
    /**
     * Get all orders (Admin only)
     * @returns OrderEntity List of all orders
     * @throws ApiError
     */
    public static ordersControllerFindAll(): CancelablePromise<Array<OrderEntity>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/orders',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
            },
        });
    }
    /**
     * Create a new order for user (Admin only)
     * @param userId
     * @param requestBody
     * @returns OrderEntity Order created successfully
     * @throws ApiError
     */
    public static ordersControllerCreateForUser(
        userId: string,
        requestBody: CreateOrderDto,
    ): CancelablePromise<OrderEntity> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/orders/{userId}',
            path: {
                'userId': userId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
            },
        });
    }
    /**
     * Get current user orders history
     * @returns OrderEntity List of user orders
     * @throws ApiError
     */
    public static ordersControllerFindMyOrders(): CancelablePromise<Array<OrderEntity>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/orders/me',
            errors: {
                401: `Unauthorized`,
            },
        });
    }
    /**
     * Get order by ID (Admin only)
     * @param id
     * @returns OrderEntity Order found
     * @throws ApiError
     */
    public static ordersControllerFindOne(
        id: string,
    ): CancelablePromise<OrderEntity> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/orders/{id}',
            path: {
                'id': id,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Order not found`,
            },
        });
    }
    /**
     * Update order (Admin only)
     * @param id
     * @param requestBody
     * @returns OrderEntity Order updated successfully
     * @throws ApiError
     */
    public static ordersControllerUpdate(
        id: string,
        requestBody: UpdateOrderDto,
    ): CancelablePromise<OrderEntity> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/orders/{id}',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Order not found`,
            },
        });
    }
    /**
     * Delete order (Admin only)
     * @param id
     * @returns OrderEntity Order deleted successfully
     * @throws ApiError
     */
    public static ordersControllerRemove(
        id: string,
    ): CancelablePromise<OrderEntity> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/orders/{id}',
            path: {
                'id': id,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Order not found`,
            },
        });
    }
}
