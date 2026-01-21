/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { UserVO } from './UserVO';
export type LoginResponse = {
    user?: UserVO;
    accessToken?: string;
    refreshToken?: string;
    tokenType?: string;
    accessTokenExpires?: number;
    refreshTokenExpires?: number;
};

