/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { BouquetEntity } from './BouquetEntity';
import type { FlowerEntity } from './FlowerEntity';
export type OrderItemEntity = {
    id: string;
    orderId: string;
    bouquetId?: Record<string, any> | null;
    flowerId?: Record<string, any> | null;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
    /**
     * Кастомизация букета (добавленные цветы)
     */
    customization?: Record<string, any> | null;
    bouquet?: BouquetEntity;
    flower?: FlowerEntity;
};

