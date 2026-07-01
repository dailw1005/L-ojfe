/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AdminUserQueryRequest } from '../models/AdminUserQueryRequest';
import type { AdminUserUpdateRoleRequest } from '../models/AdminUserUpdateRoleRequest';
import type { AdminUserUpdateStatusRequest } from '../models/AdminUserUpdateStatusRequest';
import type { BaseResponseBoolean } from '../models/BaseResponseBoolean';
import type { BaseResponseDashboardVO } from '../models/BaseResponseDashboardVO';
import type { BaseResponsePageUserVO } from '../models/BaseResponsePageUserVO';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class AdminControllerService {
    /**
     * @param requestBody
     * @returns BaseResponseBoolean OK
     * @throws ApiError
     */
    public static updateUserStatus(
        requestBody: AdminUserUpdateStatusRequest,
    ): CancelablePromise<BaseResponseBoolean> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/admin/user/update-status',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponseBoolean OK
     * @throws ApiError
     */
    public static updateUserRole(
        requestBody: AdminUserUpdateRoleRequest,
    ): CancelablePromise<BaseResponseBoolean> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/admin/user/update-role',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponsePageUserVO OK
     * @throws ApiError
     */
    public static listUsers(
        requestBody: AdminUserQueryRequest,
    ): CancelablePromise<BaseResponsePageUserVO> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/admin/user/list',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @returns BaseResponseDashboardVO OK
     * @throws ApiError
     */
    public static getDashboard(): CancelablePromise<BaseResponseDashboardVO> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/admin/dashboard',
        });
    }
}
