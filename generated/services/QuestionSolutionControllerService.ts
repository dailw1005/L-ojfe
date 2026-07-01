/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { BaseResponseBoolean } from '../models/BaseResponseBoolean';
import type { BaseResponseLong } from '../models/BaseResponseLong';
import type { BaseResponsePageQuestionSolutionVO } from '../models/BaseResponsePageQuestionSolutionVO';
import type { BaseResponseQuestionSolutionVO } from '../models/BaseResponseQuestionSolutionVO';
import type { BaseResponseSolutionStatsVO } from '../models/BaseResponseSolutionStatsVO';
import type { DeleteRequest } from '../models/DeleteRequest';
import type { QuestionSolutionAddRequest } from '../models/QuestionSolutionAddRequest';
import type { QuestionSolutionQueryRequest } from '../models/QuestionSolutionQueryRequest';
import type { QuestionSolutionUpdateRequest } from '../models/QuestionSolutionUpdateRequest';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class QuestionSolutionControllerService {
    /**
     * @param id
     * @returns BaseResponseBoolean OK
     * @throws ApiError
     */
    public static viewQuestionSolution(
        id: number,
    ): CancelablePromise<BaseResponseBoolean> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/question_solution/view',
            query: {
                'id': id,
            },
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponseBoolean OK
     * @throws ApiError
     */
    public static updateQuestionSolution(
        requestBody: QuestionSolutionUpdateRequest,
    ): CancelablePromise<BaseResponseBoolean> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/question_solution/update',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param id
     * @returns BaseResponseBoolean OK
     * @throws ApiError
     */
    public static thumbQuestionSolution(
        id: number,
    ): CancelablePromise<BaseResponseBoolean> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/question_solution/thumb',
            query: {
                'id': id,
            },
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponsePageQuestionSolutionVO OK
     * @throws ApiError
     */
    public static listQuestionSolutionByPage(
        requestBody: QuestionSolutionQueryRequest,
    ): CancelablePromise<BaseResponsePageQuestionSolutionVO> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/question_solution/list/page',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponseBoolean OK
     * @throws ApiError
     */
    public static deleteQuestionSolution(
        requestBody: DeleteRequest,
    ): CancelablePromise<BaseResponseBoolean> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/question_solution/delete',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponseLong OK
     * @throws ApiError
     */
    public static addQuestionSolution(
        requestBody: QuestionSolutionAddRequest,
    ): CancelablePromise<BaseResponseLong> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/question_solution/add',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @returns BaseResponseSolutionStatsVO OK
     * @throws ApiError
     */
    public static getUserSolutionStats(): CancelablePromise<BaseResponseSolutionStatsVO> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/question_solution/user/count',
        });
    }
    /**
     * @returns BaseResponseSolutionStatsVO OK
     * @throws ApiError
     */
    public static getTotalSolutionStats(): CancelablePromise<BaseResponseSolutionStatsVO> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/question_solution/total/count',
        });
    }
    /**
     * @param id
     * @returns BaseResponseQuestionSolutionVO OK
     * @throws ApiError
     */
    public static getQuestionSolutionById(
        id: number,
    ): CancelablePromise<BaseResponseQuestionSolutionVO> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/question_solution/get',
            query: {
                'id': id,
            },
        });
    }
}
