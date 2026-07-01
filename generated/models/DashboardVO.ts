/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { Overview } from './Overview';
import type { TrendPoint } from './TrendPoint';
export type DashboardVO = {
    overview?: Overview;
    submissionTrend?: Array<TrendPoint>;
    submissionStatusDist?: Record<string, number>;
    userTrend?: Array<TrendPoint>;
    userRoleDist?: Record<string, number>;
};

