/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { BaseResponseBoolean } from '../models/BaseResponseBoolean';
import type { BaseResponseLoginResponse } from '../models/BaseResponseLoginResponse';
import type { BaseResponseLong } from '../models/BaseResponseLong';
import type { BaseResponseString } from '../models/BaseResponseString';
import type { BaseResponseTokenResponse } from '../models/BaseResponseTokenResponse';
import type { BaseResponseUserVO } from '../models/BaseResponseUserVO';
import type { ChangePasswordRequest } from '../models/ChangePasswordRequest';
import type { TokenRefreshRequest } from '../models/TokenRefreshRequest';
import type { UserLoginRequest } from '../models/UserLoginRequest';
import type { UserRegisterRequest } from '../models/UserRegisterRequest';
import type { UserUpdateRequest } from '../models/UserUpdateRequest';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class UserControllerService {
    /**
     * @param requestBody
     * @returns BaseResponseString OK
     * @throws ApiError
     */
    public static uploadAvatar(
        requestBody?: {
            file: Blob;
        },
    ): CancelablePromise<BaseResponseString> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/user/upload-avatar',
            formData: requestBody,
            mediaType: 'multipart/form-data',
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponseUserVO OK
     * @throws ApiError
     */
    public static updateUserInfo(
        requestBody: UserUpdateRequest,
    ): CancelablePromise<BaseResponseUserVO> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/user/update',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponseLong OK
     * @throws ApiError
     */
    public static register(
        requestBody: UserRegisterRequest,
    ): CancelablePromise<BaseResponseLong> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/user/register',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponseTokenResponse OK
     * @throws ApiError
     */
    public static refreshToken(
        requestBody: TokenRefreshRequest,
    ): CancelablePromise<BaseResponseTokenResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/user/refresh-token',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @returns BaseResponseString OK
     * @throws ApiError
     */
    public static logout(): CancelablePromise<BaseResponseString> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/user/logout',
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponseLoginResponse OK
     * @throws ApiError
     */
    public static login(
        requestBody: UserLoginRequest,
    ): CancelablePromise<BaseResponseLoginResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/user/login',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponseBoolean OK
     * @throws ApiError
     */
    public static changePassword(
        requestBody: ChangePasswordRequest,
    ): CancelablePromise<BaseResponseBoolean> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/user/change-password',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @returns BaseResponseUserVO OK
     * @throws ApiError
     */
    public static getCurrentUser(): CancelablePromise<BaseResponseUserVO> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/user/get/login',
        });
    }
}
