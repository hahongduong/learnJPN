package tranning.learnJPN.common.exception;

/** Lỗi do dữ liệu người dùng gửi lên không hợp lệ => HTTP 400 kèm thông báo (xem BadRequestAdvice). */
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message);
    }
}
