package com.tuturno.security;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

import com.tuturno.model.Usuario;

@Service 
public class JwtService {
    
    private final JwtEncoder jwtEncoder;
    private final Long horas;

    public JwtService(JwtEncoder jwtEncoder,@Value("${app.jwt.horas}") Long horas) {
        this.jwtEncoder = jwtEncoder;
        this.horas = horas;
    }

    public String generarToken(Usuario usuario) {
        Instant ahora = Instant.now();

    JwtClaimsSet datos = JwtClaimsSet.builder()
                .issuer("tuturno")
                .subject(usuario.getId().toString())          // quién es (su id)
                .claim("email", usuario.getEmail())
                .claim("rol", usuario.getRol().name())        // CLIENTE, DUENO o EMPLEADO
                .issuedAt(ahora)                              // cuándo se creó
                .expiresAt(ahora.plus(horas, ChronoUnit.HOURS)) // cuándo caduca
                .build();

        JwsHeader cabecera = JwsHeader.with(MacAlgorithm.HS256).build();
        return jwtEncoder.encode(JwtEncoderParameters.from(cabecera, datos)).getTokenValue();
    }
}

