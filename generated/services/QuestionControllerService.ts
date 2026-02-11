/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { BaseResponseBoolean } from '../models/BaseResponseBoolean';
import type { BaseResponseLong } from '../models/BaseResponseLong';
import type { BaseResponsePageQuestionVO } from '../models/BaseResponsePageQuestionVO';
import type { BaseResponseQuestion } from '../models/BaseResponseQuestion';
import type { BaseResponseQuestionInfoVO } from '../models/BaseResponseQuestionInfoVO';
import type { BaseResponseQuestionVO } from '../models/BaseResponseQuestionVO';
import type { DeleteRequest } from '../models/DeleteRequest';
import type { QuestionAddRequest } from '../models/QuestionAddRequest';
import type { QuestionQueryRequest } from '../models/QuestionQueryRequest';
import type { QuestionUpdateRequest } from '../models/QuestionUpdateRequest';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class QuestionControllerService {
    /**
     * @param requestBody
     * @returns BaseResponseBoolean OK
     * @throws ApiError
     */
    public static updateQuestion(
        requestBody: QuestionUpdateRequest,
    ): CancelablePromise<BaseResponseBoolean> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/question/update',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponsePageQuestionVO OK
     * @throws ApiError
     */
    public static queryQuestion(
        requestBody: QuestionQueryRequest,
    ): CancelablePromise<BaseResponsePageQuestionVO> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/question/query',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponseBoolean OK
     * @throws ApiError
     */
    public static deleteQuestion(
        requestBody: DeleteRequest,
    ): CancelablePromise<BaseResponseBoolean> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/question/delete',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponseLong OK
     * @throws ApiError
     */
    public static addQuestion(
        requestBody: QuestionAddRequest,
    ): CancelablePromise<BaseResponseLong> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/question/add',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param id
     * @returns BaseResponseQuestionVO OK
     * @throws ApiError
     */
    public static queryQuestionVoById(
        id: number,
    ): CancelablePromise<BaseResponseQuestionVO> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/question/query/vo/byId',
            query: {
                'id': id,
            },
        });
    }
    /**
     * @param id
     * @returns BaseResponseQuestion OK
     * @throws ApiError
     */
    public static queryQuestionById(
        id: number,
    ): CancelablePromise<BaseResponseQuestion> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/question/query/byId',
            query: {
                'id': id,
            },
        });
    }
    /**
     * @returns BaseResponseQuestionInfoVO OK
     * @throws ApiError
     */
    public static getQuestionInfo(): CancelablePromise<BaseResponseQuestionInfoVO> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/question/get/questionInfo',
        });
    }
}
