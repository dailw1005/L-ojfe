# LoginResponse


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**user** | [**UserVO**](UserVO.md) |  | [optional] [default to undefined]
**accessToken** | **string** |  | [optional] [default to undefined]
**refreshToken** | **string** |  | [optional] [default to undefined]
**tokenType** | **string** |  | [optional] [default to undefined]
**accessTokenExpires** | **number** |  | [optional] [default to undefined]
**refreshTokenExpires** | **number** |  | [optional] [default to undefined]

## Example

```typescript
import { LoginResponse } from './api';

const instance: LoginResponse = {
    user,
    accessToken,
    refreshToken,
    tokenType,
    accessTokenExpires,
    refreshTokenExpires,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
