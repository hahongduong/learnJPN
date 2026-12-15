package tranning.learnJPN.common.config;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;
import tranning.learnJPN.common.exception.BadRequestException;

/**
 * Dữ liệu gửi lên không hợp lệ => 400 kèm thông báo, thay vì 500.
 * Hiện chỉ áp dụng cho các module mới (SRS, Hán Việt) để không đổi hành vi các API cũ.
 */
@RestControllerAdvice(basePackages = {"tranning.learnJPN.srs", "tranning.learnJPN.hanviet"})
public class BadRequestAdvice {

    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<Map<String, String>> handleBadRequest(BadRequestException e) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
    }
}
