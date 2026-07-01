/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { BaseResponseBoolean } from '../models/BaseResponseBoolean';
import type { BaseResponseContestDetailVO } from '../models/BaseResponseContestDetailVO';
import type { BaseResponseContestRankingVO } from '../models/BaseResponseContestRankingVO';
import type { BaseResponseListQuestionSubmitVO } from '../models/BaseResponseListQuestionSubmitVO';
import type { BaseResponseLong } from '../models/BaseResponseLong';
import type { BaseResponsePageContestVO } from '../models/BaseResponsePageContestVO';
import type { ContestCreateRequest } from '../models/ContestCreateRequest';
import type { ContestQueryRequest } from '../models/ContestQueryRequest';
import type { ContestRegisterRequest } from '../models/ContestRegisterRequest';
import type { ContestSetQuestionsRequest } from '../models/ContestSetQuestionsRequest';
import type { ContestSubmitRequest } from '../models/ContestSubmitRequest';
import type { ContestUpdateRequest } from '../models/ContestUpdateRequest';
import type { DeleteRequest } from '../models/DeleteRequest';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class ContestControllerService {
    /**
     * @param id
     * @param requestBody
     * @returns BaseResponseLong OK
     * @throws ApiError
     */
    public static submitCode(
        id: number,
        requestBody: ContestSubmitRequest,
    ): CancelablePromise<BaseResponseLong> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/contest/{id}/submit',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param id
     * @param requestBody
     * @returns BaseResponseBoolean OK
     * @throws ApiError
     */
    public static register1(
        id: number,
        requestBody: ContestRegisterRequest,
    ): CancelablePromise<BaseResponseBoolean> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/contest/{id}/register',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponseBoolean OK
     * @throws ApiError
     */
    public static updateContest(
        requestBody: ContestUpdateRequest,
    ): CancelablePromise<BaseResponseBoolean> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/contest/update',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponseBoolean OK
     * @throws ApiError
     */
    public static setQuestions(
        requestBody: ContestSetQuestionsRequest,
    ): CancelablePromise<BaseResponseBoolean> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/contest/questions/set',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponsePageContestVO OK
     * @throws ApiError
     */
    public static listContests(
        requestBody: ContestQueryRequest,
    ): CancelablePromise<BaseResponsePageContestVO> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/contest/list',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponseBoolean OK
     * @throws ApiError
     */
    public static deleteContest(
        requestBody: DeleteRequest,
    ): CancelablePromise<BaseResponseBoolean> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/contest/delete',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param requestBody
     * @returns BaseResponseLong OK
     * @throws ApiError
     */
    public static createContest(
        requestBody: ContestCreateRequest,
    ): CancelablePromise<BaseResponseLong> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/contest/create',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param id
     * @returns BaseResponseContestDetailVO OK
     * @throws ApiError
     */
    public static getContestDetail(
        id: number,
    ): CancelablePromise<BaseResponseContestDetailVO> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/contest/{id}',
            path: {
                'id': id,
            },
        });
    }
    /**
     * @param id
     * @param page
     * @param size
     * @returns BaseResponseContestRankingVO OK
     * @throws ApiError
     */
    public static getRanking(
        id: number,
        page: number = 1,
        size: number = 50,
    ): CancelablePromise<BaseResponseContestRankingVO> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/contest/{id}/ranking',
            path: {
                'id': id,
            },
            query: {
                'page': page,
                'size': size,
            },
        });
    }
    /**
     * @param id
     * @param questionId
     * @returns BaseResponseListQuestionSubmitVO OK
     * @throws ApiError
     */
    public static getMySubmissions(
        id: number,
        questionId?: number,
    ): CancelablePromise<BaseResponseListQuestionSubmitVO> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/contest/{id}/my-submissions',
            path: {
                'id': id,
            },
            query: {
                'questionId': questionId,
            },
        });
    }
}
