/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { QuestionItem } from './QuestionItem';
import type { UserVO } from './UserVO';
export type ContestDetailVO = {
    id?: number;
    title?: string;
    description?: string;
    type?: string;
    startTime?: string;
    endTime?: string;
    status?: string;
    hasPassword?: boolean;
    participantCount?: number;
    isRegistered?: boolean;
    questions?: Array<QuestionItem>;
    creator?: UserVO;
};

