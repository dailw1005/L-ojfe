/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ProblemResult } from './ProblemResult';
export type RankItem = {
    rank?: number;
    userId?: number;
    username?: string;
    avatar?: string;
    solvedCount?: number;
    penalty?: number;
    totalScore?: number;
    problemResults?: Array<ProblemResult>;
};

