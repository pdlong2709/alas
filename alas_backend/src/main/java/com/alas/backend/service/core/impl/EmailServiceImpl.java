package com.alas.backend.service.core.impl;

import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.service.core.EmailService;
import com.sendgrid.Method;
import com.sendgrid.Request;
import com.sendgrid.SendGrid;
import com.sendgrid.helpers.mail.Mail;
import com.sendgrid.helpers.mail.objects.Content;
import com.sendgrid.helpers.mail.objects.Email;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {
    @Value("${sendgrid.apiKey}")
    private String apiKey;

    @Value("${email.fromEmail}")
    private String fromEmail;

    @Value("${email.fromName}")
    private String fromName;

    @Value("${spring.application.name}")
    private String appName;

    @Value("${spring.application.supportEmail}")
    private String supportEmail;

    @Override
    public void sendOtpEmail(String to, String fullName, String otp) {
        Email from = new Email(fromEmail, fromName);
        Email toEmail = new Email(to);

        String htmlContent = buildOtpEmail(fullName, otp);
        Content content = new Content("text/html", htmlContent);

        Mail mail = new Mail(from, "[ALAS] Xác thực tài khoản", toEmail, content);

        SendGrid sg = new SendGrid(apiKey);
        Request request = new Request();

        try {
            request.setMethod(Method.POST);
            request.setEndpoint("mail/send");
            request.setBody(mail.build());
            sg.api(request);
        } catch (Exception e) {
            throw new BusinessException(ErrorCode.SEND_EMAIL_FAILED);
        }
    }

    private String buildOtpEmail(String fullName, String otp) {
        return "<!DOCTYPE html>" +
                "<html lang='vi'>" +
                "<head>" +
                "  <meta charset='UTF-8'>" +
                "  <meta name='viewport' content='width=device-width, initial-scale=1.0'>" +
                "  <title>Xác thực tài khoản</title>" +
                "</head>" +

                "<body style='margin:0; padding:0; background-color:#f2f2f2; font-family:Segoe UI, Arial, sans-serif;'>" +

                "<table width='100%' cellpadding='0' cellspacing='0' role='presentation'>" +
                "  <tr>" +
                "    <td align='center' style='padding:12px 8px;'>" +

                "<table width='100%' style='max-width:560px; background:#ffffff; border:1px solid #e0e0e0;' role='presentation'>" +

                /* ===== Header ===== */
                "<tr>" +
                "  <td style='padding:14px 20px; background:#1f2a37; border-bottom:2px solid #c9a24d;'>" +
                "    <div style='font-size:16px; font-weight:600; color:#ffffff; text-align:center; letter-spacing:0.4px;'>" +
                appName +
                "    </div>" +
                "  </td>" +
                "</tr>" +

                /* ===== Content ===== */
                "<tr>" +
                "  <td style='padding:18px 20px; font-size:14px; color:#333333; line-height:1.55;'>" +

                "    <p style='margin:0 0 6px;'>Kính gửi <strong>" + fullName + "</strong>,</p>" +

                "    <p style='margin:0 0 10px;'>" +
                "      Hệ thống ghi nhận yêu cầu xác thực tài khoản. " +
                "      Quý khách vui lòng sử dụng mã xác thực (OTP) dưới đây để tiếp tục:" +
                "    </p>" +

                /* ===== OTP ===== */
                "    <div style='margin:12px 0; padding:10px; text-align:center; border:1px solid #c9a24d; background:#faf9f7;'>" +
                "      <div style='font-size:12px; color:#666; margin-bottom:4px;'>MÃ XÁC THỰC</div>" +
                "      <div style='font-size:26px; font-weight:700; letter-spacing:5px; color:#1f2a37; font-family:Courier New, monospace;'>" +
                otp +
                "      </div>" +
                "    </div>" +

                /* ===== Notice ===== */
                "    <p style='margin:10px 0; padding:8px 10px; background:#fff6e5; border-left:3px solid #c9a24d; font-size:13px; color:#5f4b1a;'>" +
                "      <strong>Lưu ý:</strong> Mã OTP có hiệu lực trong <strong>5 phút</strong>. " +
                "      Không cung cấp mã này cho bất kỳ bên thứ ba nào." +
                "    </p>" +

                "    <p style='margin:8px 0 0;'>" +
                "      Trường hợp Quý khách không thực hiện yêu cầu này, vui lòng bỏ qua email hoặc liên hệ bộ phận hỗ trợ." +
                "    </p>" +

                "  </td>" +
                "</tr>" +

                /* ===== Footer ===== */
                "<tr>" +
                "  <td style='padding:14px 20px; background:#f9f9f9; border-top:1px solid #e0e0e0; font-size:12.5px; color:#555;'>" +

                "    <p style='margin:0 0 6px; font-weight:600; color:#1f2a37;'>Trân trọng,</p>" +
                "    <p style='margin:0 0 10px; font-weight:600; color:#1f2a37;'>ALAS Team</p>" +

                "    <p style='margin:0; text-align:center;'>" +
                "      Hỗ trợ: <strong>" + supportEmail + "</strong>" +
                "    </p>" +

                "    <p style='margin:6px 0 0; text-align:center; color:#888; font-size:11.5px;'>" +
                "      Email được gửi tự động. Vui lòng không phản hồi.<br>" +
                "      © 2026 " + appName +
                "    </p>" +

                "  </td>" +
                "</tr>" +

                "</table>" +
                "</td>" +
                "</tr>" +
                "</table>" +
                "</body>" +
                "</html>";
    }

    @Override
    public void sendAccountCredentialsEmail(String email, String fullName, String password) {
        Email from = new Email(fromEmail, fromName);
        Email toEmail = new Email(email);

        String htmlContent = buildAccountCredentialsEmail(fullName, email, password);
        Content content = new Content("text/html", htmlContent);

        Mail mail = new Mail(from, "[ALAS] Thông tin tài khoản của bạn", toEmail, content);

        SendGrid sg = new SendGrid(apiKey);
        Request request = new Request();

        try {
            request.setMethod(Method.POST);
            request.setEndpoint("mail/send");
            request.setBody(mail.build());
            sg.api(request);
        } catch (Exception e) {
            throw new BusinessException(ErrorCode.SEND_EMAIL_FAILED);
        }
    }

    private String buildAccountCredentialsEmail(String fullName, String email, String password) {
        return "<!DOCTYPE html>" +
                "<html lang='vi'>" +
                "<head>" +
                "  <meta charset='UTF-8'>" +
                "  <meta name='viewport' content='width=device-width, initial-scale=1.0'>" +
                "  <title>Thông tin tài khoản</title>" +
                "</head>" +

                "<body style='margin:0; padding:0; background-color:#f2f2f2; font-family:Segoe UI, Arial, sans-serif;'>" +

                "<table width='100%' cellpadding='0' cellspacing='0' role='presentation'>" +
                "  <tr>" +
                "    <td align='center' style='padding:12px 8px;'>" +

                "<table width='100%' style='max-width:560px; background:#ffffff; border:1px solid #e0e0e0;' role='presentation'>" +

                /* ===== Header ===== */
                "<tr>" +
                "  <td style='padding:14px 20px; background:#1f2a37; border-bottom:2px solid #c9a24d;'>" +
                "    <div style='font-size:16px; font-weight:600; color:#ffffff; text-align:center; letter-spacing:0.4px;'>" +
                appName +
                "    </div>" +
                "  </td>" +
                "</tr>" +

                /* ===== Content ===== */
                "<tr>" +
                "  <td style='padding:18px 20px; font-size:14px; color:#333333; line-height:1.55;'>" +

                "    <p style='margin:0 0 6px;'>Kính gửi <strong>" + fullName + "</strong>,</p>" +

                "    <p style='margin:0 0 10px;'>" +
                "      Tài khoản của Quý khách đã được tạo thành công trên hệ thống <strong>" + appName + "</strong>. " +
                "      Dưới đây là thông tin đăng nhập:" +
                "    </p>" +

                /* ===== Credentials ===== */
                "    <div style='margin:12px 0; padding:14px 16px; border:1px solid #c9a24d; background:#faf9f7;'>" +
                "      <table width='100%' cellpadding='0' cellspacing='0' style='font-size:14px;'>" +
                "        <tr>" +
                "          <td style='padding:4px 0; color:#666; width:120px;'>Email đăng nhập:</td>" +
                "          <td style='padding:4px 0; font-weight:600; color:#1f2a37;'>" + email + "</td>" +
                "        </tr>" +
                "        <tr>" +
                "          <td style='padding:4px 0; color:#666; width:120px;'>Mật khẩu:</td>" +
                "          <td style='padding:4px 0; font-weight:700; font-size:16px; letter-spacing:1px; color:#1f2a37; font-family:Courier New, monospace;'>" + password + "</td>" +
                "        </tr>" +
                "      </table>" +
                "    </div>" +

                /* ===== Notice ===== */
                "    <p style='margin:10px 0; padding:8px 10px; background:#fff6e5; border-left:3px solid #c9a24d; font-size:13px; color:#5f4b1a;'>" +
                "      <strong>Lưu ý:</strong> Vui lòng đăng nhập và <strong>đổi mật khẩu ngay</strong> sau lần đăng nhập đầu tiên để bảo mật tài khoản. " +
                "      Không chia sẻ thông tin đăng nhập cho bất kỳ ai." +
                "    </p>" +

                "    <p style='margin:8px 0 0;'>" +
                "      Nếu Quý khách không yêu cầu tạo tài khoản này, vui lòng liên hệ bộ phận hỗ trợ ngay." +
                "    </p>" +

                "  </td>" +
                "</tr>" +

                /* ===== Footer ===== */
                "<tr>" +
                "  <td style='padding:14px 20px; background:#f9f9f9; border-top:1px solid #e0e0e0; font-size:12.5px; color:#555;'>" +

                "    <p style='margin:0 0 6px; font-weight:600; color:#1f2a37;'>Trân trọng,</p>" +
                "    <p style='margin:0 0 10px; font-weight:600; color:#1f2a37;'>ALAS Team</p>" +

                "    <p style='margin:0; text-align:center;'>" +
                "      Hỗ trợ: <strong>" + supportEmail + "</strong>" +
                "    </p>" +

                "    <p style='margin:6px 0 0; text-align:center; color:#888; font-size:11.5px;'>" +
                "      Email được gửi tự động. Vui lòng không phản hồi.<br>" +
                "      © 2026 " + appName +
                "    </p>" +

                "  </td>" +
                "</tr>" +

                "</table>" +
                "</td>" +
                "</tr>" +
                "</table>" +
                "</body>" +
                "</html>";
    }
}