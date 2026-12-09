-- =====================================================================
-- TuTurno · Datos de prueba (SOLO para desarrollo)
-- Ejecutar a mano en un PC nuevo, DESPUÉS de arrancar el backend una vez
-- (el backend crea las tablas con Flyway).
-- Contraseña de todos los usuarios: 12345678
-- =====================================================================

INSERT INTO usuarios (email, password_hash, nombre, rol) VALUES
    ('cliente@tuturno.com', '$2a$10$3gihWiW/y9vvLiL.nWJF1eJMJn/v7AOmI2Y8fSaaWOfkpUcv5miR6', 'Cliente Prueba', 'CLIENTE'),
    ('antonio@tuturno.com', '$2a$10$3gihWiW/y9vvLiL.nWJF1eJMJn/v7AOmI2Y8fSaaWOfkpUcv5miR6', 'Antonio',        'DUENO')
ON CONFLICT DO NOTHING;
