/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { JudgeConfig } from './JudgeConfig';
export type QuestionVO = {
    id?: number;
    title?: string;
    content?: string;
    tags?: Array<string>;
    difficulty?: string;
    submitNum?: number;
    acceptedNum?: number;
    judgeConfig?: JudgeConfig;
    thumbNum?: number;
    favourNum?: number;
};

