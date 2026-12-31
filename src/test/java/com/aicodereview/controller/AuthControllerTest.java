package com.aicodereview.controller;

import com.aicodereview.dto.AuthResponse;
import com.aicodereview.dto.ChangePasswordRequest;
import com.aicodereview.dto.LoginRequest;
import com.aicodereview.dto.RegisterRequest;
import com.aicodereview.dto.RegisterResponse;
import com.aicodereview.dto.UpdateProfileRequest;
import com.aicodereview.dto.UserProfileResponse;
import com.aicodereview.service.AuthService;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    @Mock
    private AuthService authService;

    @Mock
    private Authentication authentication;

    @InjectMocks
    private AuthController authController;

    @Test
    void registerShouldReturnCreatedResponse() {
        RegisterRequest request = new RegisterRequest();

        RegisterResponse expected = new RegisterResponse(
                10L,
                "Test User",
                "test@example.com",
                "Registration successful. Please login."
        );

        when(authService.register(request)).thenReturn(expected);

        ResponseEntity<RegisterResponse> response =
                authController.register(request);

        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertEquals(expected, response.getBody());

        verify(authService).register(request);
    }

    @Test
    void loginShouldReturnJwtResponse() {
        LoginRequest request = new LoginRequest();

        AuthResponse expected = new AuthResponse(
                "test-jwt-token",
                10L,
                "Test User",
                "test@example.com"
        );

        when(authService.login(request)).thenReturn(expected);

        ResponseEntity<AuthResponse> response =
                authController.login(request);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("test-jwt-token", response.getBody().getToken());
        assertEquals("Bearer", response.getBody().getTokenType());

        verify(authService).login(request);
    }

    @Test
    void getCurrentUserShouldReturnProfile() {
        when(authentication.getName()).thenReturn("test@example.com");

        UserProfileResponse expected = new UserProfileResponse(
                10L,
                "Test User",
                "test@example.com",
                null
        );

        when(authService.getUserProfile("test@example.com"))
                .thenReturn(expected);

        ResponseEntity<UserProfileResponse> response =
                authController.getCurrentUser(authentication);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(expected, response.getBody());

        verify(authService).getUserProfile("test@example.com");
    }

    @Test
    void updateCurrentUserShouldReturnUpdatedProfile() {
        when(authentication.getName()).thenReturn("test@example.com");

        UpdateProfileRequest request = new UpdateProfileRequest();

        UserProfileResponse expected = new UserProfileResponse(
                10L,
                "Updated User",
                "test@example.com",
                null
        );

        when(authService.updateUserProfile("test@example.com", request))
                .thenReturn(expected);

        ResponseEntity<UserProfileResponse> response =
                authController.updateCurrentUser(authentication, request);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("Updated User", response.getBody().getName());

        verify(authService).updateUserProfile("test@example.com", request);
    }

    @Test
    void changePasswordShouldReturnSuccessMessage() {
        when(authentication.getName()).thenReturn("test@example.com");

        ChangePasswordRequest request = new ChangePasswordRequest();

        ResponseEntity<Map<String, String>> response =
                authController.changePassword(authentication, request);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(
                "Password changed successfully. Please login again.",
                response.getBody().get("message")
        );

        verify(authService).changePassword("test@example.com", request);
    }
}
