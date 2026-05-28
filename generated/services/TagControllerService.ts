/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { BaseResponseBoolean } from '../models/BaseResponseBoolean';
import type { BaseResponseListTag } from '../models/BaseResponseListTag';
import type { BaseResponseLong } from '../models/BaseResponseLong';
import type { BaseResponsePageTag } from '../models/BaseResponsePageTag';
import type { DeleteRequest } from '../models/DeleteRequest';
import type { TagAddRequest } from '../models/TagAddRequest';
import type { TagQueryRequest } from '../models/TagQueryRequest';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class TagControllerService {
    /**
     * @param requestBody
     * @returns BaseResponsePageTag OK
     * @throws ApiError
     */
    public static listTagByPage(
        requestBody: TagQueryRequest,
    ): CancelablePromise<BaseResponsePageTag> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/tag/list/page',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponseBoolean OK
     * @throws ApiError
     */
    public static deleteTag(
        requestBody: DeleteRequest,
    ): CancelablePromise<BaseResponseBoolean> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/tag/delete',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponseLong OK
     * @throws ApiError
     */
    public static addTag(
        requestBody: TagAddRequest,
    ): CancelablePromise<BaseResponseLong> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/tag/add',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @returns BaseResponseListTag OK
     * @throws ApiError
     */
    public static listAllTags(): CancelablePromise<BaseResponseListTag> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/tag/list/all',
        });
    }
}
