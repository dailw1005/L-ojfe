/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { BaseResponseCodeRunVO } from '../models/BaseResponseCodeRunVO';
import type { CodeRunRequest } from '../models/CodeRunRequest';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class CodeRunControllerService {
    /**
     * @param requestBody
     * @returns BaseResponseCodeRunVO OK
     * @throws ApiError
     */
    public static doRun(
        requestBody: CodeRunRequest,
    ): CancelablePromise<BaseResponseCodeRunVO> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/code_run/do',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
}
