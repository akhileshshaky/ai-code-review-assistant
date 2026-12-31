package com.aicodereview.service;

import com.aicodereview.dto.AuthResponse;
import com.aicodereview.dto.ChangePasswordRequest;
import com.aicodereview.dto.LoginRequest;
import com.aicodereview.dto.RegisterRequest;
import com.aicodereview.dto.RegisterResponse;
import com.aicodereview.dto.UpdateProfileRequest;
import com.aicodereview.dto.UserProfileResponse;
import com.aicodereview.entity.User;
import com.aicodereview.repository.UserRepository;
import com.aicodereview.security.JwtService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private UserDetailsService userDetailsService;

    @InjectMocks
    private AuthService authService;

    private User testUser;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(10L);
        testUser.setName("Test User");
        testUser.setEmail("test@example.com");
        testUser.setPassword("encoded-password");
        testUser.setTokenVersion(0L);
    }

    // 1. Registration success

    @Test
    void registerShouldSaveUserSuccessfully() {

        RegisterRequest request = new RegisterRequest();
        request.setName(" Test User ");
        request.setEmail(" TEST@EXAMPLE.COM ");
        request.setPassword("Password@123");

        when(userRepository.existsByEmail("test@example.com"))
                .thenReturn(false);

        when(passwordEncoder.encode("Password@123"))
                .thenReturn("encoded-password");

        when(userRepository.saveAndFlush(any(User.class)))
                .thenAnswer(invocation -> {
                    User user = invocation.getArgument(0);
                    user.setId(10L);
                    return user;
                });

        RegisterResponse response = authService.register(request);

        assertNotNull(response);
        assertEquals(10L, response.userId());
        assertEquals("Test User", response.name());
        assertEquals("test@example.com", response.email());

        ArgumentCaptor<User> userCaptor =
                ArgumentCaptor.forClass(User.class);

        verify(userRepository).saveAndFlush(userCaptor.capture());

        User savedUser = userCaptor.getValue();

        assertEquals("Test User", savedUser.getName());
        assertEquals("test@example.com", savedUser.getEmail());
        assertEquals("encoded-password", savedUser.getPassword());

        verify(passwordEncoder).encode("Password@123");
    }

    // 2. Duplicate email registration

    @Test
    void registerShouldRejectDuplicateEmail() {

        RegisterRequest request = new RegisterRequest();
        request.setName("Test User");
        request.setEmail("test@example.com");
        request.setPassword("Password@123");

        when(userRepository.existsByEmail("test@example.com"))
                .thenReturn(true);

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> authService.register(request)
        );

        assertEquals(
                "Email is already registered",
                exception.getMessage()
        );

        verify(userRepository, never()).saveAndFlush(any());
    }

    // 3. Database duplicate constraint handling

    @Test
    void registerShouldHandleDatabaseDuplicateEmail() {

        RegisterRequest request = new RegisterRequest();
        request.setName("Test User");
        request.setEmail("test@example.com");
        request.setPassword("Password@123");

        when(userRepository.existsByEmail("test@example.com"))
                .thenReturn(false);

        when(passwordEncoder.encode("Password@123"))
                .thenReturn("encoded-password");

        when(userRepository.saveAndFlush(any(User.class)))
                .thenThrow(new DataIntegrityViolationException(
                        "Duplicate email"
                ));

        assertThrows(
                IllegalArgumentException.class,
                () -> authService.register(request)
        );
    }

    // 4. Login success

    @Test
    void loginShouldReturnJwtTokenSuccessfully() {

        LoginRequest request = new LoginRequest();
        request.setEmail(" TEST@EXAMPLE.COM ");
        request.setPassword("Password@123");

        UserDetails userDetails =
                org.springframework.security.core.userdetails.User
                        .withUsername("test@example.com")
                        .password("encoded-password")
                        .authorities("ROLE_USER")
                        .build();

        when(userRepository.findByEmail("test@example.com"))
                .thenReturn(Optional.of(testUser));

        when(userDetailsService.loadUserByUsername("test@example.com"))
                .thenReturn(userDetails);

        when(jwtService.generateToken(userDetails, 0L))
                .thenReturn("test-jwt-token");

        AuthResponse response = authService.login(request);

        assertNotNull(response);
        assertEquals("test-jwt-token", response.getToken());
        assertEquals(10L, response.getUserId());
        assertEquals("Test User", response.getName());
        assertEquals("test@example.com", response.getEmail());

        verify(authenticationManager).authenticate(
                any(UsernamePasswordAuthenticationToken.class)
        );

        verify(jwtService).generateToken(userDetails, 0L);
    }

    // 5. Login with incorrect credentials

    @Test
    void loginShouldRejectInvalidCredentials() {

        LoginRequest request = new LoginRequest();
        request.setEmail("test@example.com");
        request.setPassword("WrongPassword");

        when(authenticationManager.authenticate(
                any(UsernamePasswordAuthenticationToken.class)
        )).thenThrow(new BadCredentialsException("Invalid credentials"));

        assertThrows(
                BadCredentialsException.class,
                () -> authService.login(request)
        );

        verifyNoInteractions(userDetailsService, jwtService);
        verify(userRepository, never()).findByEmail(anyString());
    }

    // 6. Get profile successfully

    @Test
    void getUserProfileShouldReturnUserDetails() {

        when(userRepository.findByEmail("test@example.com"))
                .thenReturn(Optional.of(testUser));

        UserProfileResponse response =
                authService.getUserProfile(" TEST@EXAMPLE.COM ");

        assertNotNull(response);
        assertEquals(10L, response.getUserId());
        assertEquals("Test User", response.getName());
        assertEquals("test@example.com", response.getEmail());
    }

    // 7. Get profile for a non-existing user

    @Test
    void getUserProfileShouldThrowWhenUserDoesNotExist() {

        when(userRepository.findByEmail("unknown@example.com"))
                .thenReturn(Optional.empty());

        assertThrows(
                IllegalArgumentException.class,
                () -> authService.getUserProfile("unknown@example.com")
        );
    }

    // 8. Update profile successfully

    @Test
    void updateUserProfileShouldTrimAndSaveName() {

        UpdateProfileRequest request = new UpdateProfileRequest();
        request.setName(" Updated User ");

        when(userRepository.findByEmail("test@example.com"))
                .thenReturn(Optional.of(testUser));

        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        UserProfileResponse response =
                authService.updateUserProfile(
                        "test@example.com",
                        request
                );

        assertEquals("Updated User", response.getName());

        verify(userRepository).save(testUser);
    }

    // 9. Change password successfully

    @Test
    void changePasswordShouldUpdateHashAndTokenVersion() {

        ChangePasswordRequest request = new ChangePasswordRequest();
        request.setCurrentPassword("OldPassword@123");
        request.setNewPassword("NewPassword@123");

        when(userRepository.findByEmail("test@example.com"))
                .thenReturn(Optional.of(testUser));

        when(passwordEncoder.matches(
                "OldPassword@123",
                "encoded-password"
        )).thenReturn(true);

        when(passwordEncoder.matches(
                "NewPassword@123",
                "encoded-password"
        )).thenReturn(false);

        when(passwordEncoder.encode("NewPassword@123"))
                .thenReturn("new-encoded-password");

        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        assertDoesNotThrow(
                () -> authService.changePassword(
                        "test@example.com",
                        request
                )
        );

        assertEquals("new-encoded-password", testUser.getPassword());
        assertEquals(1L, testUser.getTokenVersion());

        verify(userRepository).save(testUser);
    }

    // 10. Reject incorrect current password

    @Test
    void changePasswordShouldRejectIncorrectCurrentPassword() {

        ChangePasswordRequest request = new ChangePasswordRequest();
        request.setCurrentPassword("WrongPassword");
        request.setNewPassword("NewPassword@123");

        when(userRepository.findByEmail("test@example.com"))
                .thenReturn(Optional.of(testUser));

        when(passwordEncoder.matches(
                "WrongPassword",
                "encoded-password"
        )).thenReturn(false);

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> authService.changePassword(
                        "test@example.com",
                        request
                )
        );

        assertEquals(
                "Current password is incorrect",
                exception.getMessage()
        );

        verify(userRepository, never()).save(any(User.class));
    }

    // 11. Reject reusing the same password

    @Test
    void changePasswordShouldRejectSamePassword() {

        ChangePasswordRequest request = new ChangePasswordRequest();
        request.setCurrentPassword("OldPassword@123");
        request.setNewPassword("OldPassword@123");

        when(userRepository.findByEmail("test@example.com"))
                .thenReturn(Optional.of(testUser));

        when(passwordEncoder.matches(
                "OldPassword@123",
                "encoded-password"
        )).thenReturn(true);

        assertThrows(
                IllegalArgumentException.class,
                () -> authService.changePassword(
                        "test@example.com",
                        request
                )
        );

        verify(userRepository, never()).save(any(User.class));
    }
}