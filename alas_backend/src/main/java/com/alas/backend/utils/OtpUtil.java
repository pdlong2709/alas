package com.alas.backend.utils;

import java.util.Random;

public class OtpUtil {
    private static final Random random = new Random();

    private OtpUtil(){

    }

    public static String generateOtp(){
        int bound = (int) Math.pow(10, 6);
        int otp = random.nextInt(bound);
        return String.format("%06d", otp);
    }
}
