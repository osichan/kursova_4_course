/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ClientCardEntity } from './ClientCardEntity';
export type UserResponseDto = {
    id: string;
    email: string;
    fullName: string;
    phone?: Record<string, any> | null;
    role: UserResponseDto.role;
    card?: ClientCardEntity | null;
    createdAt: string;
};
export namespace UserResponseDto {
    export enum role {
        CLIENT = 'CLIENT',
        ADMIN = 'ADMIN',
    }
}

