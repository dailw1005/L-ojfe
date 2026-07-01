/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { QuestionItem } from './QuestionItem';
export type ContestCreateRequest = {
    title?: string;
    description?: string;
    type?: string;
    startTime?: string;
    endTime?: string;
    password?: string;
    questions?: Array<QuestionItem>;
};

