/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { UserVO } from './UserVO';
export type ContestVO = {
    id?: number;
    title?: string;
    description?: string;
    type?: string;
    startTime?: string;
    endTime?: string;
    hasPassword?: boolean;
    status?: string;
    participantCount?: number;
    questionCount?: number;
    userId?: number;
    creator?: UserVO;
    createTime?: string;
};

