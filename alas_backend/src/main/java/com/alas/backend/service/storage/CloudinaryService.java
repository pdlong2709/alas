package com.alas.backend.service.storage;

import com.alas.backend.config.cloudinary.CloudinaryConfig;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.cloudinary.Cloudinary;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class CloudinaryService {
    private final Cloudinary cloudinary;

    public String uploadAvatar (MultipartFile file) {
        try{
            Map uploadResult = cloudinary.uploader().upload(
                    file.getBytes(),
                    Map.of("folders", "avatars")
            );
            return uploadResult.get("secure_url").toString();
        }catch(IOException e){
            throw new BusinessException(ErrorCode.UPLOAD_IMAGE_ERROR);
        }
    }
}
