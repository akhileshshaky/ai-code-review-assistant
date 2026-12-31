package com.aicodereview.security;

import io.jsonwebtoken.ExpiredJwtException;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.util.ReflectionTestUtils;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private JwtService jwtService;
    private UserDetails userDetails;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService();

        String secret = Base64.getEncoder().encodeToString(
                "01234567890123456789012345678901"
                        .getBytes(StandardCharsets.UTF_8)
        );

        ReflectionTestUtils.setField(jwtService, "secretKey", secret);
        ReflectionTestUtils.setField(jwtService, "jwtExpiration", 60000L);

        userDetails = User.withUsername("test@example.com")
                .password("encoded-password")
                .authorities("ROLE_USER")
                .build();
    }

    @Test
    void generateTokenShouldContainUsernameAndVersion() {
        String token = jwtService.generateToken(userDetails, 3L);

        assertNotNull(token);
        assertEquals("test@example.com", jwtService.extractUsername(token));
        assertEquals(3L, jwtService.extractTokenVersion(token));
    }

    @Test
    void isTokenValidShouldAcceptMatchingUsernameAndVersion() {
        String token = jwtService.generateToken(userDetails, 0L);

        assertTrue(jwtService.isTokenValid(token, userDetails, 0L));
    }

    @Test
    void isTokenValidShouldRejectDifferentUsername() {
        String token = jwtService.generateToken(userDetails, 0L);

        UserDetails anotherUser = User.withUsername("other@example.com")
                .password("encoded-password")
                .authorities("ROLE_USER")
                .build();

        assertFalse(jwtService.isTokenValid(token, anotherUser, 0L));
    }

    @Test
    void isTokenValidShouldRejectDifferentTokenVersion() {
        String token = jwtService.generateToken(userDetails, 1L);

        assertFalse(jwtService.isTokenValid(token, userDetails, 2L));
    }

    @Test
    void extractUsernameShouldRejectExpiredToken() throws InterruptedException {
        ReflectionTestUtils.setField(jwtService, "jwtExpiration", 1L);

        String token = jwtService.generateToken(userDetails, 0L);

        Thread.sleep(30);

        assertThrows(
                ExpiredJwtException.class,
                () -> jwtService.extractUsername(token)
        );
    }
}