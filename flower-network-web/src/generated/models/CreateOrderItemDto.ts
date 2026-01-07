/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { FlowerAdditionDto } from './FlowerAdditionDto';
export type CreateOrderItemDto = {
    /**
     * ID букета (обязателен, если не указан flowerId)
     */
    bouquetId?: string;
    /**
     * ID цветка (обязателен, если не указан bouquetId)
     */
    flowerId?: string;
    quantity: number;
    /**
     * Массив добавленных цветов для кастомизации букета (только для isCustomizable = true)
     */
    additions?: Array<FlowerAdditionDto>;
};

