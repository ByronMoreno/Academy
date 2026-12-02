package edu.yavirac.plpgsqlacademy.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public final class AuthDtos {

    private AuthDtos() {}

    public record RegisterRequest(
            @NotBlank @Email String email,
            @NotBlank @Size(min = 3, max = 160) String fullName,
            @NotBlank @Size(min = 6, max = 100) String password
    ) {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record UserInfo(
            UUID id,
            String email,
            String fullName,
            Role role
    ) {
        public static UserInfo from(User u) {
            return new UserInfo(u.getId(), u.getEmail(), u.getFullName(), u.getRole());
        }
    }

    public record AuthResponse(
            String token,
            UserInfo user
    ) {}
}
