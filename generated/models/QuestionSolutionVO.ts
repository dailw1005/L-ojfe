/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { UserSimpleVO } from './UserSimpleVO';
export type QuestionSolutionVO = {
    id?: number;
    questionId?: number;
    userId?: number;
    title?: string;
    content?: string;
    tags?: Array<string>;
    thumbNum?: number;
    viewNum?: number;
    createTime?: string;
    updateTime?: string;
    userVO?: UserSimpleVO;
    hasLiked?: boolean;
    questionTitle?: string;
    difficulty?: string;
};

