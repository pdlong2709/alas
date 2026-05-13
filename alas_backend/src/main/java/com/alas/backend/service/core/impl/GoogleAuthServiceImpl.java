package com.alas.backend.service.core.impl;

import com.alas.backend.dto.response.authResponse.GoogleLoginResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.service.core.GoogleAuthService;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken.Payload;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Collections;

@Service
@RequiredArgsConstructor
public class GoogleAuthServiceImpl implements GoogleAuthService {

    @Value("${google.client-id}")
    private String clientId;

    @Override
    public GoogleLoginResponse verifyIdToken(String idToken) {
        GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier
                .Builder(new NetHttpTransport(), GsonFactory.getDefaultInstance())
                .setAudience(Collections.singletonList(clientId))
                .build();
        try{
            GoogleIdToken token = verifier.verify(idToken);
            if(token == null){
                throw new BusinessException(ErrorCode.INVALID_GOOGLE_TOKEN);
            }
            Payload payload = token.getPayload();
            return new GoogleLoginResponse(payload.getEmail(), (String) payload.get("name"));
        }catch(Exception e){
            throw new BusinessException(ErrorCode.INVALID_GOOGLE_TOKEN);
        }
    }
}
