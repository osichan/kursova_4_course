/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { UpdateUserDto } from '../models/UpdateUserDto';
import type { UserResponseDto } from '../models/UserResponseDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class UsersService {
    /**
     * Get current user profile
     * @returns UserResponseDto Current user profile
     * @throws ApiError
     */
    public static usersControllerGetCurrentUser(): CancelablePromise<UserResponseDto> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/users/me',
            errors: {
                401: `Unauthorized`,
            },
        });
    }
    /**
     * Update current user profile
     * @param requestBody
     * @returns UserResponseDto User profile updated
     * @throws ApiError
     */
    public static usersControllerUpdateCurrentUser(
        requestBody: UpdateUserDto,
    ): CancelablePromise<UserResponseDto> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/users/me',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Bad request`,
                401: `Unauthorized`,
                409: `Email already in use`,
            },
        });
    }
    /**
     * Get all users with search and filters
     * @param search Search by email, full name, or phone
     * @param role Filter by user role
     * @returns UserResponseDto List of all users
     * @throws ApiError
     */
    public static usersControllerList(
        search?: string,
        role?: 'CLIENT' | 'ADMIN',
    ): CancelablePromise<Array<UserResponseDto>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/users',
            query: {
                'search': search,
                'role': role,
            },
            errors: {
                401: `Unauthorized`,
            },
        });
    }
    /**
     * Get user by ID
     * @param id
     * @returns UserResponseDto User found
     * @throws ApiError
     */
    public static usersControllerGetById(
        id: string,
    ): CancelablePromise<UserResponseDto> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/users/{id}',
            path: {
                'id': id,
            },
            errors: {
                401: `Unauthorized`,
                404: `User not found`,
            },
        });
    }
    /**
     * Update user by ID (Admin only)
     * @param id
     * @param requestBody
     * @returns UserResponseDto User updated
     * @throws ApiError
     */
    public static usersControllerUpdateById(
        id: string,
        requestBody: UpdateUserDto,
    ): CancelablePromise<UserResponseDto> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/users/{id}',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Bad request`,
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `User not found`,
                409: `Email already in use`,
            },
        });
    }
}
