-- Crear base de datos
CREATE DATABASE IF NOT EXISTS ingweb;
USE ingweb;

SET FOREIGN_KEY_CHECKS=0;

-- Tabla usuarios
CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100),
    apellido VARCHAR(100),
    correo VARCHAR(100) UNIQUE,
    password VARCHAR(255),
    rol VARCHAR(50)
);

-- Tabla empresa
CREATE TABLE empresa (
    id_empresa INT AUTO_INCREMENT PRIMARY KEY,
    nombre_empresa VARCHAR(150),
    descripcion TEXT
);

-- Relación usuario-empresa
CREATE TABLE usuario_empresa (
    id_usuario INT,
    id_empresa INT,
    PRIMARY KEY (id_usuario, id_empresa),
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_empresa) REFERENCES empresa(id_empresa)
);

-- Controles ISO
CREATE TABLE controles_iso (
    id_control INT AUTO_INCREMENT PRIMARY KEY,
    codigo_control VARCHAR(20),
    nombre_control VARCHAR(150),
    descripcion TEXT
);

-- Evaluación de controles
CREATE TABLE evaluacion_control (
    id_evaluacion INT AUTO_INCREMENT PRIMARY KEY,
    id_empresa INT,
    id_control INT,
    estado ENUM('No implementado', 'En proceso', 'Implementado'),
    responsable VARCHAR(100),
    fecha_revision DATE,
    observaciones TEXT,
    porcentaje INT DEFAULT 0,
    FOREIGN KEY (id_empresa) REFERENCES empresa(id_empresa),
    FOREIGN KEY (id_control) REFERENCES controles_iso(id_control)
);

-- Evidencias
CREATE TABLE evidencias (
    id_evidencia INT AUTO_INCREMENT PRIMARY KEY,
    id_evaluacion INT,
    nombre_archivo VARCHAR(200),
    ruta_archivo VARCHAR(300),
    fecha_subida DATE,
    FOREIGN KEY (id_evaluacion) REFERENCES evaluacion_control(id_evaluacion)
);

-- Capacitaciones
CREATE TABLE capacitaciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(255),
    descripcion TEXT,
    fecha DATE,
    responsable VARCHAR(255)
);

SET FOREIGN_KEY_CHECKS=1;