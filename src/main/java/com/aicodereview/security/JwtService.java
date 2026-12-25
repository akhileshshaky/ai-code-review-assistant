
package com.aicodereview.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;

@Service
public class JwtService {

    @Value("${jwt.secret}")
    private String secretKey;

    @Value("${jwt.expiration}")
    private long jwtExpiration;

    private SecretKey getSigningKey() {
        byte[] keyBytes = Decoders.BASE64.decode(secretKey);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    public String generateToken(
            UserDetails userDetails,
            long tokenVersion
    ) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + jwtExpiration);

        return Jwts.builder()
                .subject(userDetails.getUsername())
                .claim("tokenVersion", tokenVersion)
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(getSigningKey())
                .compact();
    }

    public String extractUsername(String token) {
        return extractAllClaims(token).getSubject();
    }

    public long extractTokenVersion(String token) {
        Number version = extractAllClaims(token)
                .get("tokenVersion", Number.class);

        if (version == null) {
            throw new IllegalArgumentException(
                    "Token version is missing"
            );
        }

        return version.longValue();
    }

    public boolean isTokenValid(
            String token,
            UserDetails userDetails,
            long currentTokenVersion
    ) {
        Claims claims = extractAllClaims(token);

        String username = claims.getSubject();
        Number tokenVersion = claims.get(
                "tokenVersion",
                Number.class
        );

        return username != null
                && username.equals(userDetails.getUsername())
                && tokenVersion != null
                && tokenVersion.longValue() == currentTokenVersion
                && claims.getExpiration() != null
                && claims.getExpiration().after(new Date());
    }

    private Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
