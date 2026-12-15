package tranning.learnJPN.common.security;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtFilter jwtFilter;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http
    ) throws Exception {

        http
                .csrf(csrf -> csrf.disable())
                .cors(Customizer.withDefaults())
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                // Chưa đăng nhập => 401 (thay vì 403/500), để FE chuyển về trang login
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))

                .authorizeHttpRequests(auth -> auth

                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        // Trang lỗi mặc định của Spring: nếu chặn, mọi lỗi 403/500 sẽ bị đổi thành 401
                        // và FE sẽ tự đăng xuất người dùng
                        .requestMatchers("/error").permitAll()

                        // Đăng ký / đăng nhập
                        .requestMatchers("/api/auth/**").permitAll()

                        // Trang chủ & bài đọc: dùng được khi chưa đăng nhập
                        // (service tự xử lý user = null, chỉ lưu tiến độ khi có token)
                        .requestMatchers("/api/home/**").permitAll()
                        .requestMatchers("/api/reading/**").permitAll()

                        // Kho nội dung công khai: chỉ cho ĐỌC
                        .requestMatchers(HttpMethod.GET,
                                "/api/vocabulary/**",
                                "/api/kanji/**",
                                "/api/grammar/**",
                                "/api/han-viet/**",
                                "/api/flashcard-sets/public"
                        ).permitAll()

                        // Còn lại (flashcard cá nhân, add-to-set, AI...) bắt buộc đăng nhập
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
