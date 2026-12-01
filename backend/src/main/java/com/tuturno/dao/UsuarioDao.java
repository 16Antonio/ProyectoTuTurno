package com.tuturno.dao;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.tuturno.model.Usuario;

public interface UsuarioDao extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);
}