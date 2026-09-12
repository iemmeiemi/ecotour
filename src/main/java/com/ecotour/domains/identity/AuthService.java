package com.ecotour.domains.identity;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenService jwtTokenService;
    private final GoogleIdTokenService googleIdTokenService;

    AuthService(
            UserRepository users,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtTokenService jwtTokenService,
            GoogleIdTokenService googleIdTokenService
    ) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtTokenService = jwtTokenService;
        this.googleIdTokenService = googleIdTokenService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (users.existsByEmail(email)) {
            throw new DuplicateEmailException();
        }
        User user = users.save(new User(
                email,
                passwordEncoder.encode(request.password()),
                request.displayName().trim()
        ));
        return AuthResponse.bearer(jwtTokenService.issue(user), user);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        User existing = users.findByEmail(email).orElse(null);
        if (existing != null && (existing.getPasswordHash() == null || existing.getPasswordHash().isBlank())) {
            throw new PasswordLoginNotAvailableException();
        }
        var authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.password())
        );
        User user = ((IdentityUserDetails) authentication.getPrincipal()).getUser();
        return AuthResponse.bearer(jwtTokenService.issue(user), user);
    }

    @Transactional
    public AuthResponse loginWithGoogle(GoogleLoginRequest request) {
        GoogleProfile profile = googleIdTokenService.verify(request.idToken());
        User user = users.findByGoogleSub(profile.subject()).orElse(null);
        if (user == null) {
            user = users.findByEmail(profile.email()).orElse(null);
            if (user == null) {
                user = users.save(User.fromGoogle(profile.email(), profile.name(), profile.subject()));
            } else if (user.getGoogleSub() == null) {
                user.linkGoogleSub(profile.subject());
            } else if (!profile.subject().equals(user.getGoogleSub())) {
                throw new DuplicateEmailException();
            }
        }
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new org.springframework.security.authentication.DisabledException("Account is disabled");
        }
        return AuthResponse.bearer(jwtTokenService.issue(user), user);
    }

    @Transactional(readOnly = true)
    public UserResponse me(UUID userId) {
        User user = users.findById(userId).orElseThrow(UserNotFoundException::new);
        return UserResponse.from(user);
    }
}
