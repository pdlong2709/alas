export interface loginResponse {
    accessToken: string;
    tokenType: string;
}

export interface loginGoogleRequest {
    idToken: string;
}