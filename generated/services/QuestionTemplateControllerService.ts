/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { BaseResponseBoolean } from '../models/BaseResponseBoolean';
import type { BaseResponseListQuestionTemplate } from '../models/BaseResponseListQuestionTemplate';
import type { BaseResponseLong } from '../models/BaseResponseLong';
import type { BaseResponseQuestionTemplate } from '../models/BaseResponseQuestionTemplate';
import type { DeleteRequest } from '../models/DeleteRequest';
import type { QuestionTemplateAddRequest } from '../models/QuestionTemplateAddRequest';
import type { QuestionTemplateUpdateRequest } from '../models/QuestionTemplateUpdateRequest';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class QuestionTemplateControllerService {
    /**
     * @param requestBody
     * @returns BaseResponseBoolean OK
     * @throws ApiError
     */
    public static updateQuestionTemplate(
        requestBody: QuestionTemplateUpdateRequest,
    ): CancelablePromise<BaseResponseBoolean> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/question_template/update',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponseBoolean OK
     * @throws ApiError
     */
    public static deleteQuestionTemplate(
        requestBody: DeleteRequest,
    ): CancelablePromise<BaseResponseBoolean> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/question_template/delete',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponseLong OK
     * @throws ApiError
     */
    public static addQuestionTemplate(
        requestBody: QuestionTemplateAddRequest,
    ): CancelablePromise<BaseResponseLong> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/question_template/add',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param questionId
     * @returns BaseResponseListQuestionTemplate OK
     * @throws ApiError
     */
    public static listQuestionTemplateByQuestionId(
        questionId: number,
    ): CancelablePromise<BaseResponseListQuestionTemplate> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/question_template/list',
            query: {
                'questionId': questionId,
            },
        });
    }
    /**
     * @param questionId
     * @param language
     * @returns BaseResponseQuestionTemplate OK
     * @throws ApiError
     */
    public static getQuestionTemplate(
        questionId: number,
        language: string,
    ): CancelablePromise<BaseResponseQuestionTemplate> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/question_template/get',
            query: {
                'questionId': questionId,
                'language': language,
            },
        });
    }
}
