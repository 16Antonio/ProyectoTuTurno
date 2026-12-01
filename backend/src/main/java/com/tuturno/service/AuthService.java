package com.tuturno.service;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.tuturno.dto.LoginRequest;
import com.tuturno.dto.LoginResponse;
import com.tuturno.security.JwtService;
import com.tuturno.dao.UsuarioDao;
import com.tuturno.dto.RegistroRequest;
import com.tuturno.dto.UsuarioResponse;
import com.tuturno.model.Rol;
import com.tuturno.model.Usuario;

@Service
public class AuthService {

    private final UsuarioDao usuarioDao;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UsuarioDao usuarioDao, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.usuarioDao = usuarioDao;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public UsuarioResponse registrar(RegistroRequest datos) {
        // Solo se pude registrar uno mismo como cliente o com progesional
        if (datos.getRol() == Rol.EMPLEADO) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Solo puedes registrarte como cliente o como profesional");
        }

        // EL email no puede estar repetido
        String email = datos.getEmail().trim().toLowerCase();
        if (usuarioDao.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe una cuenta con ese email");
        }
        // Crear el usuario con la contraseña cifrada
        Usuario usuario = new Usuario();
        usuario.setNombre(datos.getNombre().trim());
        usuario.setEmail(email);
        usuario.setPasswordHash(passwordEncoder.encode(datos.getPassword()));
        usuario.setRol(datos.getRol());

        // Guardar y devolver los datos SIN la contraseña
        Usuario guardado = usuarioDao.save(usuario);
        return new UsuarioResponse(guardado);
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest datos) {
        // Buscar al usuario por email. Si no existe, error.
        Usuario usuario = usuarioDao.findByEmailIgnoreCase(datos.getEmail().trim())
                .orElseThrow(() -> credencialesIncorrectas());

        //Comprobar la contraseña (compara la escrita con la cifrada)
        if (!passwordEncoder.matches(datos.getPassword(), usuario.getPasswordHash())) {
            throw credencialesIncorrectas();
        }

        // Una cuenta dada de baja no puede entrar
        if (!usuario.isActivo()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Esta cuenta está desactivada");
        }

        //Todo correcto: fabricar la pulsera y devolverla junto a los datos del usuario
        String token = jwtService.generarToken(usuario);
        return new LoginResponse(token, new UsuarioResponse(usuario));
    }

    // Mismo mensaje si falla el email o la contraseña: así nadie puede averiguar
    // qué emails existen
    private ResponseStatusException credencialesIncorrectas() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email o contraseña incorrectos");
    }
}
